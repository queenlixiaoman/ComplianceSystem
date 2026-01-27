#!/bin/bash

# ============================================================
# 合规检查台账系统 - 多平台打包脚本
# ============================================================
# 使用方法:
#   ./build.sh <platform>
#   ./build.sh all          # 打包所有平台
#   ./build.sh android      # 打包安卓 APK
#   ./build.sh ios          # 打包苹果 IPA
#   ./build.sh h5           # 打包 H5 网页
#   ./build.sh mp-weixin    # 打包微信小程序
# ============================================================

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 项目根目录
PROJECT_DIR=$(cd "$(dirname "$0")" && pwd)
OUTPUT_DIR="${PROJECT_DIR}/dist"

# 打印带颜色的消息
info() { echo -e "${BLUE}[INFO]${NC} $1"; }
success() { echo -e "${GREEN}[SUCCESS]${NC} $1"; }
warning() { echo -e "${YELLOW}[WARNING]${NC} $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

# 检查依赖
check_dependencies() {
    info "检查依赖..."
    
    if ! command -v node &> /dev/null; then
        error "未安装 Node.js，请先安装: https://nodejs.org/"
    fi
    
    if ! command -v npm &> /dev/null; then
        error "未安装 npm"
    fi
    
    if [ ! -d "node_modules" ]; then
        warning "未安装依赖，正在安装..."
        npm install
    fi
    
    success "依赖检查完成"
}

# 创建输出目录
prepare_output() {
    mkdir -p "${OUTPUT_DIR}"
    info "输出目录: ${OUTPUT_DIR}"
}

# 打包 H5
build_h5() {
    info "🌐 开始打包 H5 版本..."
    npm run build:h5
    
    # 复制到输出目录
    mkdir -p "${OUTPUT_DIR}/h5"
    cp -r dist/build/h5/* "${OUTPUT_DIR}/h5/"
    
    success "✅ H5 打包完成!"
    echo "   输出目录: ${OUTPUT_DIR}/h5"
    echo "   部署方式: 将 h5 目录内容上传到 Web 服务器"
}

# 打包微信小程序
build_mp_weixin() {
    info "📱 开始打包微信小程序..."
    npm run build:mp-weixin
    
    # 复制到输出目录
    mkdir -p "${OUTPUT_DIR}/mp-weixin"
    cp -r dist/build/mp-weixin/* "${OUTPUT_DIR}/mp-weixin/"
    
    success "✅ 微信小程序打包完成!"
    echo "   输出目录: ${OUTPUT_DIR}/mp-weixin"
    echo "   部署方式: 使用微信开发者工具打开此目录并上传"
}

# 打包安卓
build_android() {
    info "🤖 开始打包 Android 版本..."
    
    # 检查是否有 HBuilderX CLI
    if command -v cli &> /dev/null; then
        # 使用 HBuilderX CLI 打包
        cli pack --config pack.config.json --platform android
    else
        warning "未安装 HBuilderX CLI，将生成 App 资源包"
        warning "请使用 HBuilderX 进行云打包或本地打包"
        
        # 生成 App 资源
        npm run build:app
        
        mkdir -p "${OUTPUT_DIR}/android"
        cp -r dist/build/app/* "${OUTPUT_DIR}/android/"
        
        echo ""
        echo "📋 Android 打包步骤:"
        echo "   1. 安装 HBuilderX: https://www.dcloud.io/hbuilderx.html"
        echo "   2. 使用 HBuilderX 打开项目"
        echo "   3. 选择 发行 -> 原生App-云打包 -> Android"
        echo "   4. 配置证书后提交云打包"
        echo "   5. 下载生成的 .apk 文件"
    fi
    
    success "✅ Android 资源包准备完成!"
    echo "   输出目录: ${OUTPUT_DIR}/android"
}

# 打包苹果
build_ios() {
    info "🍎 开始打包 iOS 版本..."
    
    # 检查是否是 Mac
    if [[ "$OSTYPE" != "darwin"* ]]; then
        warning "iOS 打包需要在 Mac 系统上进行"
    fi
    
    # 检查是否有 HBuilderX CLI
    if command -v cli &> /dev/null; then
        cli pack --config pack.config.json --platform ios
    else
        warning "未安装 HBuilderX CLI，将生成 App 资源包"
        warning "请使用 HBuilderX 进行云打包或导出到 Xcode"
        
        npm run build:app
        
        mkdir -p "${OUTPUT_DIR}/ios"
        cp -r dist/build/app/* "${OUTPUT_DIR}/ios/"
        
        echo ""
        echo "📋 iOS 打包步骤:"
        echo "   1. 安装 HBuilderX: https://www.dcloud.io/hbuilderx.html"
        echo "   2. 使用 HBuilderX 打开项目"
        echo "   3. 选择 发行 -> 原生App-云打包 -> iOS"
        echo "   4. 配置 Apple Developer 证书和描述文件"
        echo "   5. 提交云打包或导出 Xcode 项目"
        echo "   6. 使用 Transporter 上传到 App Store"
    fi
    
    success "✅ iOS 资源包准备完成!"
    echo "   输出目录: ${OUTPUT_DIR}/ios"
}

# 打包所有平台
build_all() {
    info "🚀 开始打包所有平台..."
    echo ""
    
    build_h5
    echo ""
    
    build_mp_weixin
    echo ""
    
    build_android
    echo ""
    
    build_ios
    echo ""
    
    success "🎉 所有平台打包完成!"
    echo ""
    echo "📦 输出目录结构:"
    echo "   ${OUTPUT_DIR}/"
    echo "   ├── h5/           # H5 网页版"
    echo "   ├── mp-weixin/    # 微信小程序"
    echo "   ├── android/      # Android App 资源"
    echo "   └── ios/          # iOS App 资源"
}

# 显示帮助
show_help() {
    echo ""
    echo "合规检查台账系统 - 多平台打包脚本"
    echo ""
    echo "使用方法:"
    echo "  ./build.sh <platform>"
    echo ""
    echo "平台选项:"
    echo "  h5          打包 H5 网页版"
    echo "  mp-weixin   打包微信小程序"
    echo "  android     打包 Android App"
    echo "  ios         打包 iOS App"
    echo "  all         打包所有平台"
    echo ""
    echo "示例:"
    echo "  ./build.sh h5           # 打包 H5"
    echo "  ./build.sh android      # 打包 Android"
    echo "  ./build.sh all          # 打包所有平台"
    echo ""
}

# 主函数
main() {
    echo ""
    echo "============================================================"
    echo "  合规检查台账系统 - 多平台打包工具"
    echo "============================================================"
    echo ""
    
    cd "${PROJECT_DIR}"
    
    check_dependencies
    prepare_output
    
    case "${1:-}" in
        h5)
            build_h5
            ;;
        mp-weixin|weixin|wechat)
            build_mp_weixin
            ;;
        android)
            build_android
            ;;
        ios)
            build_ios
            ;;
        all)
            build_all
            ;;
        help|-h|--help)
            show_help
            ;;
        *)
            if [ -z "${1:-}" ]; then
                show_help
            else
                error "未知平台: $1，使用 './build.sh help' 查看帮助"
            fi
            ;;
    esac
    
    echo ""
}

main "$@"
