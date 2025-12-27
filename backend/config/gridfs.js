const mongoose = require("mongoose");
const Grid = require("gridfs-stream");

let gfs;

const connectGridFS = (conn) => {
  gfs = Grid(conn.db, mongoose.mongo);
  gfs.collection("faces"); // GridFS collection name
};

module.exports = { connectGridFS, getGFS: () => gfs };
