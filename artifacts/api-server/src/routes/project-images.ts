import { Readable } from "stream";
import { getAuth } from "@clerk/express";
import { RequestProjectImageUploadBody, RequestProjectImageUploadResponse } from "@workspace/api-zod";
import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, communityProjectsTable } from "@workspace/db";
import { getObjectAclPolicy, ObjectPermission } from "../lib/objectAcl";
import { ObjectStorageService, ObjectNotFoundError } from "../lib/objectStorage";

const router: IRouter = Router();
const objectStorageService = new ObjectStorageService();
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

router.post("/storage/project-image-uploads", async (req, res): Promise<void> => {
  const userId = getAuth(req).userId;
  if (!userId) {
    res.status(401).json({ error: "Sign in to upload a project image." });
    return;
  }
  const parsed = RequestProjectImageUploadBody.safeParse(req.body);
  if (!parsed.success || parsed.data.size > MAX_IMAGE_BYTES || !ALLOWED_IMAGE_TYPES.has(parsed.data.contentType)) {
    res.status(400).json({ error: "Choose a JPEG, PNG, or WebP project image up to 5 MB." });
    return;
  }
  try {
    const uploadURL = await objectStorageService.getObjectEntityUploadURL(userId);
    const imagePath = objectStorageService.normalizeObjectEntityPath(uploadURL);
    res.json(RequestProjectImageUploadResponse.parse({ uploadURL, imagePath }));
  } catch {
    req.log.error("Could not create a project image upload URL");
    res.status(500).json({ error: "Project image storage is temporarily unavailable. Please try again." });
  }
});

router.get("/storage/project-images/:id", async (req, res): Promise<void> => {
  const id = req.params.id;
  if (!/^[0-9a-f-]{36}$/.test(id)) {
    res.status(404).json({ error: "Project image not found." });
    return;
  }
  try {
    const imageUrl = `/api/storage/project-images/${id}`;
    const [project] = await db.select({ imagePath: communityProjectsTable.imagePath })
      .from(communityProjectsTable)
      .where(eq(communityProjectsTable.imageUrl, imageUrl))
      .limit(1);
    if (!project?.imagePath) {
      res.status(404).json({ error: "Project image not found." });
      return;
    }
    const objectFile = await objectStorageService.getObjectEntityFile(project.imagePath);
    const policy = await getObjectAclPolicy(objectFile);
    const canRead = await objectStorageService.canAccessObjectEntity({
      objectFile,
      requestedPermission: ObjectPermission.READ,
    });
    if (!canRead || policy?.visibility !== "public") {
      res.status(404).json({ error: "Project image not found." });
      return;
    }
    const response = await objectStorageService.downloadObject(objectFile, 86400);
    res.status(response.status);
    response.headers.forEach((value, key) => res.setHeader(key, value));
    res.setHeader("X-Content-Type-Options", "nosniff");
    if (response.body) {
      Readable.fromWeb(response.body as ReadableStream<Uint8Array>).pipe(res);
    } else {
      res.end();
    }
  } catch (error) {
    if (error instanceof ObjectNotFoundError) {
      res.status(404).json({ error: "Project image not found." });
      return;
    }
    req.log.error("Could not serve a project image");
    res.status(500).json({ error: "Project image is temporarily unavailable." });
  }
});

router.get("/storage/public-objects/*filePath", async (req, res): Promise<void> => {
  const raw = req.params.filePath;
  const path = Array.isArray(raw) ? raw.join("/") : raw;
  if (!path || path.split("/").some(part => part === ".." || part === ".")) {
    res.status(404).json({ error: "File not found." });
    return;
  }
  try {
    const file = await objectStorageService.searchPublicObject(path);
    if (!file) {
      res.status(404).json({ error: "File not found." });
      return;
    }
    const response = await objectStorageService.downloadObject(file);
    response.headers.forEach((value, key) => res.setHeader(key, value));
    res.setHeader("X-Content-Type-Options", "nosniff");
    if (response.body) Readable.fromWeb(response.body as ReadableStream<Uint8Array>).pipe(res);
    else res.end();
  } catch {
    req.log.error("Could not serve a public storage asset");
    res.status(500).json({ error: "File is temporarily unavailable." });
  }
});

export default router;
