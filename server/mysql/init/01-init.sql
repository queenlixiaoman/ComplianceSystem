-- 合规检查台账系统 - 数据库初始化脚本
-- 此脚本在 MySQL 容器首次启动时自动执行

-- 设置字符集
SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

-- 确保数据库使用 utf8mb4
ALTER DATABASE IF EXISTS heguixitong CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 初始化完成提示
SELECT '✅ 数据库初始化完成' AS message;
