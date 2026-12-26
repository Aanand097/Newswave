import fs from "fs";
import path from "path";
import multer from "multer";
import { AppError } from "./errorHandler";

const verificationUploadDir = path.resolve(__dirname, "../../uploads/verification");
fs.mkdirSync(verificationUploadDir, { recursive: true });

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, verificationUploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = [".jpg", ".jpeg", ".png", ".webp", ".pdf"].includes(ext) ? ext : "";
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `doc-${uniqueSuffix}${safeExt}`);
  },
});

export const uploadVerificationDoc = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(new AppError("Only JPG, PNG, WebP, or PDF files up to 5MB are allowed", 400, "INVALID_FILE_TYPE"));
      return;
    }
    cb(null, true);
  },
});
