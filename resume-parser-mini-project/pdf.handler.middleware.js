import multer from "multer";

const STORAGE = multer.memoryStorage();

function onlyPDF(req, file, cb) {
  if (file.mimetype === "application/pdf") {
    cb(null, true);
  } else {
    cb(new Error("Only PDF files are allowed"), false);
  }
}

const saveToMemory = multer({
  storage: STORAGE,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: onlyPDF,
});

export default saveToMemory;
