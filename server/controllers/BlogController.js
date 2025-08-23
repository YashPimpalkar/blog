import fs from "fs";
import imagekit from "../config/imagekit.js";
import Blog from "../models/Blog.js";
import Comment from "../models/Comment.js";
import main from "../config/gemini.js";

export const addBlog = async (req, res) => {
  try {
    const { title, subTitle, description, category, isPublished } = JSON.parse(
      req.body.blog
    );
    const imageFile = req.file;
    if (!title || !description || !category || !imageFile) {
      return res
        .status(400)
        .json({ success: false, message: "All fields are required" });
    }
    const filebuffer = fs.readFileSync(imageFile.path);
    // upload image to imagekit
    const response = await imagekit.upload({
      file: filebuffer,
      fileName: imageFile.filename,
      folder: "blog",
    });

    // optimization image
    const optimizedImage = await imagekit.url({
      path: response.filePath,
      transformation: [
        { quality: "auto" }, // Auto compression
        { format: "webp" }, // Convert to webp
        { width: "1280" }, // Resize to 1280px
      ],
    });

    const image = optimizedImage;

    await Blog.create({
      title,
      subTitle,
      description,
      category,
      image,
      isPublished,
    });

    res.json({ success: true, message: "Blog added successfully" });
  } catch (error) {
    console.log("Error adding blog:", error);
    res
      .status(500)
      .json({ success: false, message: "Error adding blog", error });
  }
};

export const getAllBlog = async (req, res) => {
  try {
    const blogs = await Blog.find({ isPublished: true });
    res.json({ success: true, blogs });
  } catch (error) {
    console.log("Error fetching blogs:", error);
    res
      .status(500)
      .json({ success: false, message: "Error fetching blogs", error });
  }
};

export const getBlogById = async (req, res) => {
  try {
    const { blogId } = req.params;
    const blog = await Blog.findById(blogId);
    if (!blog) {
      return res
        .status(404)
        .json({ success: false, message: "Blog not found" });
    }
    res.json({ success: true, blog });
  } catch (error) {
    console.log("Error fetching blog:", error);
    res
      .status(500)
      .json({ success: false, message: "Error fetching blog", error });
  }
};

export const deleteBlogById = async (req, res) => {
  try {
    const { id } = req.body;
    await Blog.findByIdAndDelete(id);


  //  delete associated comments
    await Comment.deleteMany({ blog: id });

    res.json({ success: true, message: "Blog deleted successfully" });
  } catch (error) {
    console.log("Error deleting blog:", error);
    res
      .status(500)
      .json({ success: false, message: "Error deleting blog", error });
  }
};


export const togglePublish = async (req, res) => {
  try {
    const { id } = req.body;
    const blog = await Blog.findById(id);
    if (!blog) {
      return res
        .status(404)
        .json({ success: false, message: "Blog not found" });
    }
    blog.isPublished = !blog.isPublished;
    await blog.save();
    res.json({ success: true, message: "Blog updated successfully", blog });
  } catch (error) {
    console.log("Error toggling blog publish status:", error);
    res
      .status(500)
      .json({ success: false, message: "Error toggling blog publish status", error });
  }
}



export const addComment = async (req, res) => {
  try {
    const { blog, name, content } = req.body;
    await Comment.create({ blog, name, content });
    res.json({ success: true, message: "Comment added for review" });
  } catch (error) {
    console.log("Error adding comment:", error);
    res
      .status(500)
      .json({ success: false, message: "Error adding comment", error });
  }
};


export const  getBlogComment =async (req, res) => {
  try {
    const { blogId } = req.body;
    const comments = await Comment.find({ blog: blogId, isApproved: true }).sort({ createdAt: -1 });
    res.json({ success: true, comments });
  } catch (error) {
    console.log("Error fetching blog comments:", error);
    res
      .status(500)
      .json({ success: false, message: "Error fetching blog comments", error });
  }
}


export const generateContent = async (req, res) => {
  try {
    const { prompt } = req.body;
    const content = await main(prompt  + 'generate a blog content for this topic in simple text format');
    res.json({ success: true, content });
  } catch (error) {
    console.log("Error generating content:", error);
    res
      .status(500)
      .json({ success: false, message: error.message, error });
  }
};

