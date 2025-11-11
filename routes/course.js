const { Router } = require("express");
const { courseModel, purchaseModel } = require("../db");
const { userMiddleware } = require("../middlewares/user");

const courseRouter = Router();

// purchase
courseRouter.post("/purchase", userMiddleware, async (req, res) => {
  const { courseId } = req.body;

  try {
    await purchaseModel.create({
      courseId,
      userId: req.userId,
    });

    res.status(200).json({ message: "Course purchase successful!" });
  } catch (error) {
    console.log(error);
    res.status(504).json({ messsage: "Error in course purchase" });
  }
});

// preview
courseRouter.get("/preview", async (req, res) => {
  try {
    const courses = await courseModel.find({});

    res.status(200).json({ courses });
  } catch (error) {
    console.log(error);
    res.status(504).json({ messsage: "Error in preview all courses" });
  }
});

module.exports = { courseRouter };
