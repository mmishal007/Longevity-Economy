import { and, count, desc, eq, gte, sql } from "drizzle-orm";
import { clerkClient, getAuth } from "@clerk/express";
import { Router, type IRouter } from "express";
import { db, communityProjectsTable } from "@workspace/db";
import {
  CreateCommunityProjectBody,
  ListCommunityProjectsResponse,
  ListCommunityProjectsResponseItem,
  UpdateCommunityProjectBody,
  UpdateCommunityProjectParams,
  DeleteCommunityProjectParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function toProjectResponse(project: typeof communityProjectsTable.$inferSelect) {
  return ListCommunityProjectsResponseItem.parse({
    ...project,
    impact: "",
    status: "Community",
  });
}

router.get("/projects/community", async (_req, res): Promise<void> => {
  const projects = await db
    .select()
    .from(communityProjectsTable)
    .orderBy(desc(communityProjectsTable.createdAt), desc(communityProjectsTable.id));

  res.json(ListCommunityProjectsResponse.parse(projects.map(toProjectResponse)));
});

function normalizeProject(data: typeof CreateCommunityProjectBody._output) {
  const title = data.title.trim();
  const description = data.description.trim();
  const lead = data.lead.trim();
  const category = data.category?.trim() ?? "";
  let link = data.link?.trim() || null;
  if (!title || description.length < 20 || !lead) {
    throw new Error("Add a project name, a description of at least 20 characters, and a project lead or hub.");
  }

  if (link) {
    try {
      const url = new URL(link);
      if (url.protocol !== "http:" && url.protocol !== "https:") {
        throw new Error("Unsupported project link protocol");
      }
      if (url.username || url.password) {
        throw new Error("Project links must not contain credentials");
      }
      link = url.href;
    } catch {
      throw new Error("Use a public http or https project link without sign-in credentials.");
    }
  }
  return { title, description, lead, category, link };
}

router.get("/projects/community/mine", async (req, res): Promise<void> => {
  const userId = getAuth(req).userId;
  if (!userId) {
    res.status(401).json({ error: "Sign in to manage your projects." });
    return;
  }
  res.set("Cache-Control", "private, no-store");
  const projects = await db.select().from(communityProjectsTable)
    .where(eq(communityProjectsTable.ownerClerkUserId, userId))
    .orderBy(desc(communityProjectsTable.createdAt), desc(communityProjectsTable.id));
  res.json(ListCommunityProjectsResponse.parse(projects.map(toProjectResponse)));
});

router.put("/projects/community/:id", async (req, res): Promise<void> => {
  const userId = getAuth(req).userId;
  if (!userId) {
    res.status(401).json({ error: "Sign in to manage your projects." });
    return;
  }
  const params = UpdateCommunityProjectParams.safeParse(req.params);
  const parsed = UpdateCommunityProjectBody.safeParse(req.body);
  if (!params.success || !Number.isInteger(params.data.id) || !parsed.success) {
    res.status(400).json({ error: "Check the project details and try again." });
    return;
  }
  let values;
  try {
    values = normalizeProject(parsed.data);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
    return;
  }
  // Check ownership in the mutation itself, so anonymous records and other
  // contributors' projects cannot be changed, even during concurrent requests.
  const [project] = await db.update(communityProjectsTable).set(values)
    .where(and(eq(communityProjectsTable.id, params.data.id), eq(communityProjectsTable.ownerClerkUserId, userId)))
    .returning();
  if (!project) {
    res.status(404).json({ error: "Project not found or not owned by your account." });
    return;
  }
  res.json(toProjectResponse(project));
});

router.delete("/projects/community/:id", async (req, res): Promise<void> => {
  const userId = getAuth(req).userId;
  if (!userId) {
    res.status(401).json({ error: "Sign in to manage your projects." });
    return;
  }
  const params = DeleteCommunityProjectParams.safeParse(req.params);
  if (!params.success || !Number.isInteger(params.data.id)) {
    res.status(400).json({ error: "Invalid project identifier." });
    return;
  }
  const [project] = await db.delete(communityProjectsTable)
    .where(and(eq(communityProjectsTable.id, params.data.id), eq(communityProjectsTable.ownerClerkUserId, userId)))
    .returning({ id: communityProjectsTable.id });
  if (!project) {
    res.status(404).json({ error: "Project not found or not owned by your account." });
    return;
  }
  res.status(204).end();
});

router.post("/projects/community", async (req, res): Promise<void> => {
  const ownerClerkUserId = getAuth(req).userId;
  if (!ownerClerkUserId) {
    res.status(401).json({ error: "Sign up or sign in to add a project." });
    return;
  }
  const parsed = CreateCommunityProjectBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Check the project details and try again." });
    return;
  }
  let values;
  try {
    values = normalizeProject(parsed.data);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
    return;
  }
  let authorName: string;
  let authorImageUrl: string | null;
  try {
    const account = await clerkClient.users.getUser(ownerClerkUserId);
    authorName = [account.firstName, account.lastName].filter(Boolean).join(" ").trim() || account.username || "Community member";
    authorImageUrl = account.hasImage ? account.imageUrl : null;
  } catch {
    req.log.warn("Project publication stopped because the account profile could not be verified");
    res.status(503).json({ error: "We couldn't load your account name and photo. Please try again." });
    return;
  }

  // A shared burst limit protects this public publishing endpoint without
  // collecting visitors' IP addresses or depending on proxy headers.
  const result = await db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(73428190)`);
    const [recent] = await tx
      .select({ total: count() })
      .from(communityProjectsTable)
      .where(gte(communityProjectsTable.createdAt, new Date(Date.now() - 60_000)));
    if ((recent?.total ?? 0) >= 20) return { limited: true as const };

    const [project] = await tx
      .insert(communityProjectsTable)
      .values({ ...values, ownerClerkUserId, authorName, authorImageUrl })
      .returning();
    return { limited: false as const, project };
  });

  if (result.limited) {
    res.set("Retry-After", "60");
    res.status(429).json({ error: "Many projects were just submitted. Please wait a minute and try again." });
    return;
  }
  const project = result.project;

  if (!project) {
    res.status(500).json({ error: "The project could not be saved. Please try again." });
    return;
  }

  req.log.info({ projectId: project.id }, "Community project published");
  res.status(201).json(toProjectResponse(project));
});

export default router;
