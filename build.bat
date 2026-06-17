@echo off
chcp 65001 > nul
echo.
echo ========================================
echo  数字充值API接口服务系统 - 系统构建
echo ========================================
echo.

cd /d %~dp0

REM 检查并创建静态资源目录
if not exist "backend\src\main\resources\static" (
    mkdir "backend\src\main\resources\static"
)

REM 同步前台静态资源
echo [步骤 1/3] 同步前台静态资源文件...
powershell -Command "New-Item -ItemType Directory -Path '%~dp0backend\src\main\resources\static' -Force > $null; Copy-Item -Path '%~dp0frontend\*' -Destination '%~dp0backend\src\main\resources\static' -Recurse -Force"
if %errorlevel% neq 0 (
    echo [错误] 静态资源复制失败
    pause
    exit /b 1
)
echo [完成] 前台静态资源同步完毕。
echo.

REM 编译打包后端程序
echo [步骤 2/3] 编译并打包 Java 服务程序...
call "%~dp0backend\apache-maven-3.8.8\bin\mvn.cmd" -f "%~dp0backend\pom.xml" clean package -DskipTests
if %errorlevel% neq 0 (
    echo [错误] 后端项目编译打包失败
    pause
    exit /b 1
)
echo [完成] 后端服务编译打包成功。
echo.

REM 提取可运行Jar包至主根目录
echo [步骤 3/3] 提取运行包体至项目根目录...
if exist "recharge-service.jar" (
    del /Q "recharge-service.jar"
)
copy "%~dp0backend\target\recharge-service.jar" "%~dp0recharge-service.jar" > nul
if %errorlevel% neq 0 (
    echo [错误] 复制 Jar 包失败
    pause
    exit /b 1
)
echo [完成] 运行包体提取完毕 (recharge-service.jar)。
echo.

echo ========================================
echo  系统构建成功！请执行 start.bat 运行系统
echo ========================================
pause
