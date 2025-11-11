const { Router } = require("express");
const { z } = require("zod");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { userModel, purchaseModel, courseModel } = require("../db");
const { userMiddleware } = require("../middlewares/user");

const userRouter = Router();

// signup
userRouter.post("/signup", async (req, res) => {
  const requestBody = z.object({
    email: z.string().email(),
    password: z.string(),
  });

  const result = requestBody.safeParse(req.body);

  if (!result.success) {
    return res.status(403).json({
      error: result.error,
    });
  }

  const { email, password } = result.data;

  try {
    const hashPassword = await bcrypt.hash(password, 5);

    await userModel.create({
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
userRouter.post("/signin", async (req, res) => {
  const { email, password } = req.body;

  if (!email && !password)
    return res.status(403).json({ message: "Empty credentials!" });

  try {
    const user = await userModel.findOne({ email });

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (isPasswordCorrect) {
      const token = jwt.sign({ id: user._id }, process.env.JWT_USER_SECRET);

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

// purchases
userRouter.get("/purchases", userMiddleware, async (req, res) => {
  try {
    const purchases = await purchaseModel.find({ userId: req.userId });

    const courses = await courseModel.find({
      _id: { $in: purchases.map((p) => p.courseId) },
    });

    res.status(200).json({ purchases, courses });
  } catch (error) {
    console.log(error);
    res.status(504).json({ message: "Error in fetching purchases" });
  }
});

module.exports = { userRouter };
