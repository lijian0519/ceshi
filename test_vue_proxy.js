// Vue项目的代理服务器测试脚本 - 使用代理服务器的JSON消息格式
import WebSocket from 'ws';

// 配置
const proxyUrl = 'ws://localhost:8080/mqtt';
const testTopic = 'tanks/data'; // Vue项目中订阅的主题

console.log('🚀 Vue项目代理服务器测试开始');
console.log(`📡 连接到代理服务器: ${proxyUrl}`);
console.log(`🎯 测试主题: ${testTopic}`);

// 创建WebSocket连接
const ws = new WebSocket(proxyUrl);

// 连接建立
ws.on('open', () => {
  console.log('✅ 成功连接到代理服务器!');
  
  // 订阅主题
  const subscribeMessage = JSON.stringify({
    type: 'subscribe',
    topic: testTopic
  });
  
  console.log('📩 发送订阅请求:', subscribeMessage);
  ws.send(subscribeMessage);
  
  // 发布测试消息
  setTimeout(() => {
    const publishMessage = JSON.stringify({
      type: 'publish',
      topic: testTopic,
      message: JSON.stringify({test: 'Hello from Vue proxy test!', timestamp: new Date().toISOString()})
    });
    
    console.log('📤 发布测试消息:', publishMessage);
    ws.send(publishMessage);
  }, 2000);
  
  // 5秒后关闭连接
  setTimeout(() => {
    console.log('🔌 关闭连接...');
    ws.close();
  }, 8000);
});

// 接收消息
ws.on('message', (data) => {
  try {
    const message = data.toString();
    console.log('📥 收到消息:', message);
    
    // 尝试解析JSON
    try {
      const jsonData = JSON.parse(message);
      console.log('📝 解析后的JSON数据:', jsonData);
    } catch (e) {
      console.log('ℹ️  消息不是JSON格式');
    }
  } catch (error) {
    console.error('❌ 处理消息错误:', error);
  }
});

// 连接错误
ws.on('error', (error) => {
  console.error('❌ WebSocket连接错误:', error.message);
});

// 连接关闭
ws.on('close', (code, reason) => {
  console.log(`🔌 WebSocket连接已关闭，代码: ${code}, 原因: ${reason || '无'}`);
  console.log('🏁 Vue项目代理服务器测试结束');
});

// 超时处理
setTimeout(() => {
  if (ws.readyState !== WebSocket.CLOSED) {
    console.error('❌ 测试超时，强制关闭连接');
    ws.close();
  }
}, 10000);