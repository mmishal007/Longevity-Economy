import { desc } from "drizzle-orm";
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
    .orderBy(desc(communityProjectsTable.createdAt));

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
  const link = parsed.data.link?.trim() || null;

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
    } catch {
      res.status(400).json({ error: "Use a valid http or https project link." });
      return;
    }
  }

  const [project] = await db
    .insert(communityProjectsTable)
    .values({ title, description, lead, category, link })
    .returning();

  if (!project) {
    res.status(500).json({ error: "The project could not be saved. Please try again." });
    return;
  }

  req.log.info({ projectId: project.id }, "Community project published");
  res.status(201).json(toProjectResponse(project));
});

export default router;
