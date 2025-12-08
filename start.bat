@echo off
REM 坦克监控系统启动脚本

echo =================================
echo 坦克监控系统 (tank_monitor_vue)
echo =================================
echo.

REM 检查当前目录是否有package.json
if not exist package.json (
    echo 错误: 请在项目根目录运行此脚本
    echo 当前目录: %cd%
    pause
    exit /b 1
)

echo 1. 检查Node.js是否安装...
node -v >nul 2>&1
if errorlevel 1 (
    echo 错误: 未检测到Node.js，请先安装Node.js
    echo 下载地址: https://nodejs.org/
    pause
    exit /b 1
)

echo 2. 检查npm是否安装...
npm -v >nul 2>&1
if errorlevel 1 (
    echo 错误: 未检测到npm，请先安装npm
    echo 下载地址: https://nodejs.org/
    pause
    exit /b 1
)

echo 3. 检查依赖是否已安装...
if not exist node_modules (
    echo 依赖未安装，正在安装...
    npm install
    if errorlevel 1 (
        echo 错误: 依赖安装失败
        pause
        exit /b 1
    )
    echo 依赖安装成功
)

echo.
echo 4. 启动开发服务器...
echo 访问地址: http://localhost:5173
echo 按 Ctrl+C 停止服务器
echo.
npm run dev

pause
