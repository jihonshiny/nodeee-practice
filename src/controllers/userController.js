const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userService = require("../services/userService");
const updateNicknameService = require("../services/updateNickname");

const userController = {
  getUsers: async (req, res, next) => {
    try {
      const { page, name } = req.query;
      const users = await userService.getUsersByPage(page, 10, name || "");
      res.json(users);
    } catch (err) {
      next(err);
    }
  },

  signup: async (req, res, next) => {
    try {
      const { name, email, password, nickname } = req.body;
      if (!name || !nickname) {
        throw new Error("이름과 닉네임은 필수입니다.");
      }

      await userService.createUser(name, email, password, nickname);
      res.status(201).json({ message: "가입 완료 (50포인트 지급)" });
    } catch (err) {
      next(err);
    }
  },

  login: async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const user = await userService.getUsersByEmail(email);
      if (!user) return res.status(401).json({ message: "없는 이메일" });

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(401).json({ message: "비밀번호 오류" });

      const token = jwt.sign(
        { id: user.id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
      );

      res.json({ message: "로그인 성공", token });
    } catch (err) {
      next(err);
    }
  },

  getMyPoints: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const data = await userService.getMyPoints(userId);
      res.json(data);
    } catch (err) {
      next(err);
    }
  },

  getMyProfile: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const user = await userService.getUserById(userId);
      
      if (!user) {
        return res.status(404).json({ message: "사용자를 찾을 수 없습니다." });
      }
      
      res.json(user);
    } catch (err) {
      next(err);
    }
  },

  changeNickname: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const { newNickname } = req.body;

      if (!newNickname) {
        return res.status(400).json({ message: "새로운 닉네임을 입력해주세요." });
      }

      await updateNicknameService.updateNickname(userId, newNickname);
      res.json({ message: "닉네임이 변경되었습니다.", nickname: newNickname });
    } catch (err) {
      next(err);
    }
  },
  

  updateProfile: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const imageUrl = `/uploads/${req.file.filename}`;

      await userService.updateProfile(userId, imageUrl);
      res.json({ message: "프로필 변경 완료", url: imageUrl });
    } catch (err) {
      next(err);
    }
  },


  changePassword: async (req, res, next) => {
    try {
      const userId = req.user.id;
      const { currentPassword, newPassword } = req.body;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "기존 비밀번호와 새 비밀번호를 모두 입력해주세요." });
      }

      const userPassword = await userService.getUserPasswordById(userId);
      if (!userPassword) {
        return res.status(404).json({ message: "없습니다." });
      }

      const isMatch = await bcrypt.compare(currentPassword, userPassword);
      if (!isMatch) {
        return res.status(401).json({ message: "비번 다름름" });
      }

      await userService.updatePassword(userId, newPassword);
      res.json({ message: "비번 변경 성공공." });
    } catch (err) {
      next(err);
    }
  },
};


module.exports = userController;