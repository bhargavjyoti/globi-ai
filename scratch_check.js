import mongoose from 'mongoose';
import dotenv from 'dotenv';
import FileUpload from './api/models/FileUpload.js';

dotenv.config();

const run = async () => {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected successfully!');

    console.log('\nFetching last 10 file uploads...');
    const files = await FileUpload.find()
      .sort({ createdAt: -1 })
      .limit(10);

    if (files.length === 0) {
      console.log('No file uploads found.');
    } else {
      files.forEach((file, idx) => {
        console.log(`\n[File #${idx + 1}]`);
        console.log(`ID: ${file._id}`);
        console.log(`Name: ${file.fileName}`);
        console.log(`Type: ${file.fileType}`);
        console.log(`Category: ${file.category}`);
        console.log(`Status: ${file.parseStatus}`);
        console.log(`Error: ${file.parseError}`);
        console.log(`Created At: ${file.createdAt}`);
      });
    }
  } catch (error) {
    console.error('Failed to query DB:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\nDisconnected from database.');
  }
};

run();
