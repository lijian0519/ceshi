import mqtt from 'mqtt';

// 配置MQTT连接参数
const options = {
  clientId: 'vue_mqtt_test_client',
  // 注意：在通过代理服务器连接时，认证信息会由代理服务器处理
  // 所以这里不需要包含username和password
  keepalive: 60,
  clean: true,
  reconnectPeriod: 5000,
  connectTimeout: 30000,
  rejectUnauthorized: false
};

// 连接URL - 使用我们的代理服务器
const mqttUrl = 'ws://localhost:8080/mqtt';

console.log('🚀 开始MQTT连接测试');
console.log('📡 连接URL:', mqttUrl);
console.log('👤 用户名:', options.username);

// 尝试连接
const client = mqtt.connect(mqttUrl, options);

// 连接事件
client.on('connect', () => {
  console.log('✅ 成功连接到MQTT服务器!');
  console.log('📩 订阅主题: tanks/data');
  client.subscribe('tanks/data', (err) => {
    if (err) {
      console.error('❌ 订阅失败:', err);
    } else {
      console.log('✅ 订阅成功!');
      // 发送测试消息
      console.log('📤 发布测试消息...');
      client.publish('tanks/test', JSON.stringify({test: 'vue_client_test'}), (err) => {
        if (err) {
          console.error('❌ 发布失败:', err);
        } else {
          console.log('✅ 测试消息发布成功!');
        }
      });
    }
  });
  
  // 5秒后断开连接
  setTimeout(() => {
    console.log('🔌 断开连接...');
    client.end();
  }, 5000);
});

// 错误事件
client.on('error', (error) => {
  console.error('❌ MQTT连接错误:', error);
});

// 断开连接事件
client.on('disconnect', (packet) => {
  console.log('🔌 已断开连接:', packet);
});

// 消息接收事件
client.on('message', (topic, message) => {
  console.log('📥 收到消息 - 主题:', topic);
  console.log('   消息内容:', message.toString());
});