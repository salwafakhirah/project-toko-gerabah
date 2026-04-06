login: async (req, res) => {
  const { username, password } = req.body;

  try {
    const result = await pool.query(
      "SELECT * FROM users WHERE username=$1 AND is_active=TRUE",
      [username]
    );

    if (!result.rows.length) {
      return res.status(401).json({ message: "Username / password salah" });
    }

    const user = result.rows[0];
    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      return res.status(401).json({ message: "Username / password salah" });
    }

    // invalidate refresh token lama
    await pool.query(
      "UPDATE refresh_tokens SET is_valid=FALSE WHERE user_id=$1",
      [user.id]
    );

    const accessToken = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    const refreshToken = jwt.sign(
      { id: user.id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: "7d" }
    );

    await pool.query(
      `INSERT INTO refresh_tokens (user_id, token, expired_at)
       VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
      [user.id, refreshToken]
    );

    res.json({
      status: "success",
      message: "Login berhasil",
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
        role: user.role
      }
    });

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
}
refreshToken: async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({ message: "Refresh token diperlukan" });
  }

  try {
    const tokenResult = await pool.query(
      "SELECT * FROM refresh_tokens WHERE token=$1 AND is_valid=TRUE",
      [refreshToken]
    );

    if (!tokenResult.rows.length) {
      return res.status(403).json({ message: "Refresh token tidak valid" });
    }

    jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET, async (err, decoded) => {
      if (err) return res.status(403).json({ message: "Refresh token expired" });

      const userResult = await pool.query(
        "SELECT id, username, role FROM users WHERE id=$1 AND is_active=TRUE",
        [decoded.id]
      );

      if (!userResult.rows.length) {
        return res.status(403).json({ message: "User tidak valid" });
      }

      const user = userResult.rows[0];

      const newAccessToken = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
      );

      res.json({ accessToken: newAccessToken });
    });

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
}
logout: async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({ message: "Refresh token diperlukan" });
  }

  try {
    await pool.query(
      "UPDATE refresh_tokens SET is_valid=FALSE WHERE token=$1",
      [refreshToken]
    );

    res.json({ message: "Logout berhasil" });

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
}
