/*const userSchema = new mongoose.Schema({
    name: String,
    email: String,
    age: Number,
});*/

/*import mongoose from 'mongoose';
const { Schema } = mongoose;

const blogSchema = new Schema({
  title: String, // String is shorthand for {type: String}
  author: String,
  body: String,
  comments: [{ body: String, date: Date }],
  date: { type: Date, default: Date.now },
  hidden: Boolean,
  meta: {
    votes: Number,
    favs: Number
  }
});*/

//INSERT:INSERTING MULTIPLE;
/*const user = mongoose.model("User",userSchema);
user.insertMany([
  { name:"Tony", email: "tony@gmail.com", age: 50},
  { name: "Bruce", email: "bruce@gmail.com", age: 47},
  { name: "Peter", email: "peter@gmail.com", age: 30},
]).then((res) => {
  console.log(res);
});*/
//https://www.npmjs.com/package/mongodb
import mangoose from "mangoose";
import express from "express";

let a = await mongoose.connect("mongodb://localhost:27017/")
const express = require('express')
const app = express()
const = 3000


app.get('/',(req, res) => {
  res.send('Hello World!')
})

app.listen(port, () => {
  console.log(`Example app listeningon port ${port}`)
})































































































































































































































































