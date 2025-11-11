const { Router } = require("express");
const { z } = require("zod");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { courseModel, adminModel } = require("../db");
const { adminMiddleware } = require("../middlewares/admin");

const adminRouter = Router();

// signup
adminRouter.post("/signup", async (req, res) => {
  const authRequestBody = z.object({
    email: z.string().email(),
    password: z.string(),
  });

  const result = authRequestBody.safeParse(req.body);

  if (!result.success) {
    return res.status(403).json({ error: result.error });
  }

  const { email, password } = result.data;

  try {
    const hashPassword = await bcrypt.hash(password, 5);

    await adminModel.create({
      email,
      password: hashPassword,
    });

    res.status(200).json({ message: "Signup successful!" });
  } catch (error) {
    console.log(error);
    res.status(504).json({ message: "Error while signup" });
  }
});

// signin
adminRouter.post("/signin", async (req, res) => {
  const { email, password } = req.body;

  if (!email && !password)
    return res.status(403).json({ message: "Empty credentials!" });

  try {
    const user = await adminModel.findOne({ email });

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (isPasswordCorrect) {
      const token = jwt.sign({ id: user._id }, process.env.JWT_ADMIN_SECRET);

      res.status(200).json({
        token,
        message: "Signin succcessful!",
      });
    } else {
      res.status(403).json({ message: "Invalid password" });
    }
  } catch (error) {
    console.log(error);
    res.status(504).json({ message: "Error while signin" });
  }
});

// create course
adminRouter.post("/course", adminMiddleware, async (req, res) => {
  const courseRequestBody = z.object({
    title: z.string(),
    description: z.string(),
    price: z.number(),
  });

  const result = courseRequestBody.safeParse(req.body);

  if (!result.success) {
    return res.status(403).json({ error: result.error });
  }

  const { title, description, price } = result.data;

  try {
    await courseModel.create({
      title,
      description,
      price,
      creatorId: req.userId,
    });

    res.status(200).json({ message: "Course creation successful!" });
  } catch (error) {
    console.log(error);
    res.status(503).json({ message: "Error in creating course" });
  }
});

// edit course
adminRouter.put("/course", adminMiddleware, async (req, res) => {
  const courseRequestBody = z.object({
    courseId: z.string(),
    title: z.string(),
    description: z.string(),
    price: z.number(),
  });

  const result = courseRequestBody.safeParse(req.body);

  if (!result.success) {
    return res.status(403).json({ error: result.error });
  }

  const { courseId, title, description, price } = result.data;

  try {
    const course = await courseModel.updateOne(
      {
        _id: courseId,
        creatorId: req.userId,
      },
      {
        title,
        description,
        price,
      }
    );

    res.status(200).json({ course, message: "Course updation successful!" });
  } catch (error) {
    console.log(error);
    res.status(503).json({ message: "Error in updating course" });
  }
});

// preview all created courses
adminRouter.get("/course/bulk", adminMiddleware, async (req, res) => {
  try {
    const courses = await courseModel.find({ creatorId: req.userId });

    res.status(200).json({ courses });
  } catch (error) {
    console.log(error);
    res
      .status(403)
      .json({ message: "Error in preview admin's created courses" });
  }
});

module.exports = { adminRouter };
