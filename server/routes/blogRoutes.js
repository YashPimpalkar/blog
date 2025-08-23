import express from "express";
import { addBlog, addComment, deleteBlogById, generateContent, getAllBlog, getBlogById, getBlogComment, togglePublish } from "../controllers/BlogController.js";
import upload from "../middleware/multer.js";
import auth from "../middleware/auth.js";

const blogRouter = express.Router();

blogRouter.post("/add", upload.single("image"), auth, addBlog);
blogRouter.get("/all",  getAllBlog);
blogRouter.get("/:blogId", getBlogById);
blogRouter.post("/delete",auth, deleteBlogById);
blogRouter.post("/toggle-publish",auth, togglePublish);


blogRouter.post("/add-comment",addComment);
blogRouter.post("/comment",getBlogComment);


blogRouter.post("/generate-content",auth,  generateContent);

export default blogRouter;