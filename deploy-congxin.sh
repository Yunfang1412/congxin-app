#!/bin/bash
# 从心应用 - 华为云 ECS 一键部署脚本
# 在 ECS 上执行：bash deploy-congxin.sh

set -e
echo "====== 从心应用部署开始 ======"

# 1. 安装 Python 3.11
echo "[1/5] 安装 Python 3.11..."
sudo apt-get update -qq
sudo apt-get install -y -qq python3.11 python3.11-venv python3-pip > /dev/null 2>&1

# 2. 创建工作目录
echo "[2/5] 创建工作目录..."
sudo mkdir -p /opt/congxin
sudo chown $USER:$USER /opt/congxin

# 3. 克隆代码
echo "[3/5] 克隆代码..."
cd /opt/congxin
if [ -d ".git" ]; then
    git pull
else
    git clone https://github.com/Yunfang1412/congxin-app.git .
fi

# 4. 安装依赖
echo "[4/5] 安装依赖..."
python3.11 -m venv venv
source venv/bin/activate
pip install -r requirements.txt -q

# 5. 启动服务（后台运行，开机自启）
echo "[5/5] 配置服务..."
sudo tee /etc/systemd/system/congxin.service > /dev/null <<EOF
[Unit]
Description=Congxin App
After=network.target

[Service]
Type=simple
User=$USER
WorkingDirectory=/opt/congxin
ExecStart=/opt/congxin/venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable congxin
sudo systemctl restart congxin

echo ""
echo "====== 部署完成！======"
echo "服务状态："
sudo systemctl status congxin --no-pager -l
echo ""
echo "公网访问地址：http://你的ECS公网IP:8000"
echo "查看日志：sudo journalctl -u congxin -f"