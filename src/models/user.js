import bcrypt from 'bcrypt';
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: { type: String, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true, minlength: 8 },
    avatar: {
      type: String,
      default: 'https://ac.goit.global/fullstack/react/default-avatar.jpg',
    },
  },
  { timestamps: true, versionKey: false },
);

userSchema.pre('save', async function prepareUser() {
  if (!this.username) {
    this.username = this.email;
  }

  if (this.isModified('password')) {
    const isAlreadyHashed = /^\$2[aby]\$\d{2}\$/.test(this.password);
    if (!isAlreadyHashed) {
      this.password = await bcrypt.hash(this.password, 10);
    }
  }
});

userSchema.methods.toJSON = function toJSON() {
  const user = this.toObject();
  delete user.password;
  return user;
};

export const User = mongoose.model('User', userSchema);
