const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const ObjectId = mongoose.Types.ObjectId;

const user = new Schema({
  email: { type: String, unique: true },
  password: String,
});

const admin = new Schema({
  email: { type: String, unique: true },
  password: String,
});

const course = new Schema({
  title: String,
  description: String,
  price: Number,
  creatorId: ObjectId,
});

const purshase = new Schema({
  courseId: ObjectId,
  userId: ObjectId,
});

const userModel = mongoose.model("users", user);
const adminModel = mongoose.model("admins", admin);
const courseModel = mongoose.model("courses", course);
const purchaseModel = mongoose.model("purchases", purshase);

module.exports = {
  userModel,
  adminModel,
  courseModel,
  purchaseModel,
};
