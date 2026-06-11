const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// 模拟数据库
const users = {};

// 根路径 - 欢迎信息 + API文档
app.get("/", (req, res) => {
  res.json({
    message: "VIP API Server is running 🚀",
    endpoints: {
      "GET /": "查看 API 文档（当前页面）",
      "POST /create-order": "创建订单，需要传递 { user: '用户名' }",
      "GET /notify": "支付回调（模拟），需要传递 ?orderId=ORDER_xxx",
      "GET /vip": "查询VIP状态，需要传递 ?user=用户名"
    },
    example: {
      create_order: {
        method: "POST",
        url: "https://api-server-2n3o.onrender.com/create-order",
        body: { user: "your_username" }
      },
      check_vip: {
        method: "GET",
        url: "https://api-server-2n3o.onrender.com/vip?user=your_username"
      }
    }
  });
});

// 创建订单
app.post("/create-order", (req, res) => {
  const { user } = req.body;

  if (!user) {
    return res.status(400).json({ error: "缺少 user 参数" });
  }

  const orderId = "ORDER_" + Date.now();

  const payUrl = "https://example-pay.com/pay?orderId=" + orderId;

  users[orderId] = {
    user,
    vip: false
  };

  res.json({ 
    success: true,
    payUrl, 
    orderId,
    message: "订单创建成功，请访问 payUrl 完成支付"
  });
});

// 支付回调（模拟）
app.get("/notify", (req, res) => {
  const { orderId } = req.query;

  if (!orderId) {
    return res.status(400).send("缺少 orderId 参数");
  }

  if (users[orderId]) {
    users[orderId].vip = true;
    console.log(`✅ 用户 ${users[orderId].user} 已激活VIP`);
    res.send("OK - VIP activated");
  } else {
    res.status(404).send("Order not found");
  }
});

// 查询VIP
app.get("/vip", (req, res) => {
  const { user } = req.query;

  if (!user) {
    return res.status(400).json({ error: "缺少 user 参数" });
  }

  const isVIP = Object.values(users).some(
    u => u.user === user && u.vip
  );

  res.json({ 
    user,
    isVIP,
    message: isVIP ? "您是VIP会员" : "您还不是VIP会员"
  });
});

// 404 处理 - 未找到的路由
app.use((req, res) => {
  res.status(404).json({
    error: "路由不存在",
    message: "请访问 / 查看可用的 API 端点"
  });
});

// 启动服务器
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});