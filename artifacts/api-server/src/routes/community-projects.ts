import { count, desc, gte, sql } from "drizzle-orm";
import { Router, type IRouter } from "express";
import { db, communityProjectsTable } from "@workspace/db";
import {
  CreateCommunityProjectBody,
  ListCommunityProjectsResponse,
  ListCommunityProjectsResponseItem,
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

router.post("/projects/community", async (req, res): Promise<void> => {
  const parsed = CreateCommunityProjectBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.issues }, "Invalid community project submission");
    res.status(400).json({ error: "Check the project details and try again." });
    return;
  }

  const title = parsed.data.title.trim();
  const description = parsed.data.description.trim();
  const lead = parsed.data.lead.trim();
  const category = parsed.data.category?.trim() ?? "";
  let link = parsed.data.link?.trim() || null;

  if (!title || description.length < 20 || !lead) {
    res.status(400).json({
      error: "Add a project name, a description of at least 20 characters, and a project lead or hub.",
    });
    return;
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
      res.status(400).json({ error: "Use a public http or https project link without sign-in credentials." });
      return;
    }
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
      .values({ title, description, lead, category, link })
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
