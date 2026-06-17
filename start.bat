@echo off
chcp 65001 > nul
echo.
echo ========================================
echo  数字充值API接口服务系统 - 系统启动
echo ========================================
echo.

cd /d %~dp0

REM 检测 Java 运行环境
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo [错误] 系统检测到当前环境未配置 Java 运行环境
    echo [提示] 请安装并配置 JDK 17 或更高版本环境变量后重试
    pause
    exit /b 1
)

REM 校验 Jar 包就绪状态
if not exist "recharge-service.jar" (
    echo [信息] 根目录未发现 recharge-service.jar，尝试提取中...
    if exist "backend\target\recharge-service.jar" (
        copy "%~dp0backend\target\recharge-service.jar" "%~dp0recharge-service.jar" > nul
    ) else (
        echo [错误] 未发现已编译好的运行包，请先执行 build.bat 进行项目构建
        pause
        exit /b 1
    )
)

echo [信息] 充值网关接口服务正在启动中，请稍候...
echo [地址] 访问主控制台页面：http://localhost:8080/index.html
echo [控制] 若要终止运行服务，请在此控制台窗口按 Ctrl + C 键
echo.

java -jar recharge-service.jar

pause
