import mqtt from 'mqtt';

// 配置MQTT连接参数
const config = {
  server: 'facf0536.ala.cn-hangzhou.emqxsl.cn',
  port: '8883',
  clientId: 'mqtt_test_client_' + Math.random().toString(36).substring(2, 10),
  username: 'python_test',
  password: 'python_test',
  useTls: true
};

// 构建连接URL
const protocol = config.useTls ? 'mqtts' : 'mqtt';
const url = `${protocol}://${config.server}:${config.port}`;

// 配置连接选项
const options = {
  clientId: config.clientId,
  username: config.username,
  password: config.password,
  keepalive: 60,
  clean: true,
  reconnectPeriod: 5000,
  connectTimeout: 30000,
  rejectUnauthorized: config.useTls
};

console.log(`正在尝试连接到MQTT服务器: ${url}`);
console.log(`客户端ID: ${config.clientId}`);

// 尝试连接
const client = mqtt.connect(url, options);

// 监听连接事件
client.on('connect', () => {
  console.log('✅ MQTT连接成功！');
  client.end();
});

// 监听错误事件
client.on('error', (error) => {
  console.error('❌ MQTT连接错误:', error.message);
});

// 监听重连事件
client.on('reconnect', () => {
  console.log('🔄 正在重新连接...');
});

// 监听关闭事件
client.on('close', () => {
  console.log('🔌 MQTT连接已关闭');
});