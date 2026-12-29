-- Database đồ án quản lý công việc (MySQL 8 / MariaDB)
-- CẢNH BÁO: nhập lại sẽ xóa các bảng cùng tên trong task_manager_v2.
CREATE DATABASE IF NOT EXISTS task_manager_v2 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE task_manager_v2;
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS event_exceptions;
DROP TABLE IF EXISTS event_reminders;
DROP TABLE IF EXISTS event_steps;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS calendars;
DROP TABLE IF EXISTS documents;
DROP TABLE IF EXISTS workspace_messages;
DROP TABLE IF EXISTS comments;
DROP TABLE IF EXISTS task_assignments;
DROP TABLE IF EXISTS tasks;
DROP TABLE IF EXISTS workspace_user;
DROP TABLE IF EXISTS workspaces;
DROP TABLE IF EXISTS personal_access_tokens;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

-- users: 15 dòng
CREATE TABLE users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  email_verified_at TIMESTAMP NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'user',
  is_locked TINYINT(1) NOT NULL DEFAULT 0,
  remember_token VARCHAR(100) NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO users (id, name, email, password, role, is_locked) VALUES
(1, 'Quản trị viên', 'admin@gmail.com', '$2y$10$hf8M0qks3J7T5ytEPnAIP.TMllniQ50ILlfDINDg/cgsBxzFfGSoy', 'admin', 0),
(2, 'Nguyễn Văn An', 'user1@gmail.com', '$2y$10$Ys10t8c8q5CIVACyX9znmebTfn0QDknRD9KTLPAaa0FQ3XHdzv55e', 'user', 0),
(3, 'Trần Thị Bình', 'user2@gmail.com', '$2y$10$S9fzdZBDU3JOJiOh7lRRgefDHFcsgT4mDaCy5/RtTh6FVTKRqdp6W', 'user', 0),
(4, 'Lê Hoàng Cường', 'user3@gmail.com', '$2y$10$0f7Kf.KisJ/bh7R0kd2rne6lYQqUGT72hsAHtbJ4lBcAc9FM4FWD2', 'user', 0),
(5, 'Phạm Thu Dung', 'user4@gmail.com', '$2y$10$0fN/zC4Ab0pXjkhTMK4S1ed64LVJHGGjKqvxC1/9/rVi5x0NYhuM6', 'user', 0),
(6, 'Hoàng Minh Đức', 'user5@gmail.com', '$2y$10$nYoj3yyZOAGnsgFqmEQ/t.oaObMrBuurCcLNKGJ1isEMMcRW6A5fS', 'user', 0),
(7, 'Vũ Ngọc Giang', 'user6@gmail.com', '$2y$10$DfZzwzbO3c0vpmI.Dwss4.MnMrFQhqWcTt68pKENeYYfOOxQlDZo6', 'user', 0),
(8, 'Đặng Quốc Huy', 'user7@gmail.com', '$2y$10$jiqFWen3h3NHFr/QWzk5oeDRZx..q9uRWJv5KVG2xH/AFMMnCzblm', 'user', 0),
(9, 'Bùi Thanh Hương', 'user8@gmail.com', '$2y$10$KmJ7OpBznuhxvKP/8eBky.72KmHfGd3ab//qRW3W1DkpbL361OrKe', 'user', 0),
(10, 'Đỗ Gia Khánh', 'user9@gmail.com', '$2y$10$hdfmIFH6ntA066mu3.omn.kSpwoOEdD/eXYdT/pRMujvjI4sKL80u', 'user', 0),
(11, 'Ngô Phương Linh', 'user10@gmail.com', '$2y$10$alrlCpJBTpNkwX6rum2ZJuXt2oGvD3zBkXUIwynMXBtZw4JpPXQEm', 'user', 0),
(12, 'Dương Tuấn Minh', 'user11@gmail.com', '$2y$10$vT11lVnO0ZyZEbl.bu9CC.2N2w066lvC5dHDIP0GaEtQSIttCrff.', 'user', 0),
(13, 'Lý Bảo Ngọc', 'user12@gmail.com', '$2y$10$2zy2zi7Ps.uoqHqAXMtCL.rNvZTzigcTxnTaRKggK2rer66ndr/sm', 'user', 0),
(14, 'Phan Anh Quân', 'user13@gmail.com', '$2y$10$fhSmUL1r8ah013qyfS9eV.xfOIAiCeqkphcYagas0zgXV7rfXhU2.', 'user', 0),
(15, 'Võ Thảo Vy', 'user14@gmail.com', '$2y$10$gl2fNPYgE9a9uSzVcsNe7uBffcGqJmmab/1hWdkYagOcnwW70fS/G', 'user', 1);

-- Token do ứng dụng tạo khi đăng nhập.
CREATE TABLE personal_access_tokens (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  tokenable_type VARCHAR(255) NOT NULL,
  tokenable_id BIGINT UNSIGNED NOT NULL,
  name TEXT NOT NULL,
  token VARCHAR(64) NOT NULL UNIQUE,
  abilities TEXT NULL,
  last_used_at TIMESTAMP NULL,
  expires_at TIMESTAMP NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX (tokenable_type, tokenable_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Workspace cá nhân lưu tài liệu riêng. Workspace nhóm dùng để giao việc.
CREATE TABLE workspaces (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  owner_id BIGINT UNSIGNED NOT NULL,
  is_personal TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE (id, is_personal),
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO workspaces (id, name, owner_id, is_personal) VALUES
(1, 'Cá nhân', 1, 1),
(2, 'Cá nhân', 2, 1),
(3, 'Cá nhân', 3, 1),
(4, 'Cá nhân', 4, 1),
(5, 'Cá nhân', 5, 1),
(6, 'Cá nhân', 6, 1),
(7, 'Cá nhân', 7, 1),
(8, 'Cá nhân', 8, 1),
(9, 'Cá nhân', 9, 1),
(10, 'Cá nhân', 10, 1),
(11, 'Cá nhân', 11, 1),
(12, 'Cá nhân', 12, 1),
(13, 'Cá nhân', 13, 1),
(14, 'Cá nhân', 14, 1),
(15, 'Cá nhân', 15, 1),
(16, 'Đồ án Lập trình di động', 3, 0),
(17, 'Nhóm Marketing', 4, 0),
(18, 'CLB Tin học', 5, 0),
(19, 'Dự án Website bán hàng', 6, 0),
(20, 'Nhóm học tiếng Anh', 7, 0),
(21, 'Tổ chức sự kiện', 8, 0),
(22, 'Nhóm Thiết kế', 9, 0),
(23, 'Nhóm Backend', 10, 0),
(24, 'Nhóm Kiểm thử', 11, 0),
(25, 'Đội bóng lớp', 12, 0),
(26, 'Nhóm Nghiên cứu', 13, 0),
(27, 'Chiến dịch Mùa hè Xanh', 14, 0),
(28, 'Nhóm Nội dung', 2, 0),
(29, 'Nhóm Khởi nghiệp', 3, 0),
(30, 'Ban cán sự lớp', 4, 0);

-- workspace_user: 60 dòng
CREATE TABLE workspace_user (
  workspace_id BIGINT UNSIGNED NOT NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'member',
  PRIMARY KEY (workspace_id, user_id),
  FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO workspace_user (workspace_id, user_id, role) VALUES
(1, 1, 'owner'),
(2, 2, 'owner'),
(3, 3, 'owner'),
(4, 4, 'owner'),
(5, 5, 'owner'),
(6, 6, 'owner'),
(7, 7, 'owner'),
(8, 8, 'owner'),
(9, 9, 'owner'),
(10, 10, 'owner'),
(11, 11, 'owner'),
(12, 12, 'owner'),
(13, 13, 'owner'),
(14, 14, 'owner'),
(15, 15, 'owner'),
(16, 3, 'owner'),
(17, 4, 'owner'),
(18, 5, 'owner'),
(19, 6, 'owner'),
(20, 7, 'owner'),
(21, 8, 'owner'),
(22, 9, 'owner'),
(23, 10, 'owner'),
(24, 11, 'owner'),
(25, 12, 'owner'),
(26, 13, 'owner'),
(27, 14, 'owner'),
(28, 2, 'owner'),
(29, 3, 'owner'),
(30, 4, 'owner'),
(16, 4, 'member'),
(16, 5, 'member'),
(17, 5, 'member'),
(17, 6, 'member'),
(18, 6, 'member'),
(18, 7, 'member'),
(19, 7, 'member'),
(19, 8, 'member'),
(20, 8, 'member'),
(20, 9, 'member'),
(21, 9, 'member'),
(21, 10, 'member'),
(22, 10, 'member'),
(22, 11, 'member'),
(23, 11, 'member'),
(23, 12, 'member'),
(24, 12, 'member'),
(24, 13, 'member'),
(25, 13, 'member'),
(25, 14, 'member'),
(26, 14, 'member'),
(26, 2, 'member'),
(27, 2, 'member'),
(27, 3, 'member'),
(28, 3, 'member'),
(28, 4, 'member'),
(29, 4, 'member'),
(29, 5, 'member'),
(30, 5, 'member'),
(30, 6, 'member');

-- tasks: việc nhóm. Chỉ workspace nhóm được chứa việc.
CREATE TABLE tasks (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  workspace_id BIGINT UNSIGNED NOT NULL,
  created_by BIGINT UNSIGNED NOT NULL,
  workspace_is_personal TINYINT(1) NOT NULL DEFAULT 0,
  title VARCHAR(255) NOT NULL,
  description TEXT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'todo',
  priority VARCHAR(20) NOT NULL DEFAULT 'medium',
  due_at DATETIME NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CHECK (status IN ('todo', 'doing', 'done')),
  CHECK (priority IN ('low', 'medium', 'high')),
  UNIQUE (id, workspace_id),
  INDEX (workspace_id, status, due_at),
  FOREIGN KEY (workspace_id, workspace_is_personal) REFERENCES workspaces(id, is_personal) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
  CHECK (workspace_is_personal = 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO tasks (id, workspace_id, created_by, title, description, status, priority, due_at) VALUES
(1, 16, 3, 'Phân tích yêu cầu', 'Công việc: Phân tích yêu cầu', 'doing', 'medium', '2027-01-05 17:00:00'),
(2, 17, 4, 'Lên kế hoạch đăng bài', 'Công việc: Lên kế hoạch đăng bài', 'done', 'high', '2027-01-06 17:00:00'),
(3, 18, 5, 'Chuẩn bị buổi sinh hoạt', 'Công việc: Chuẩn bị buổi sinh hoạt', 'todo', 'low', '2027-01-07 17:00:00'),
(4, 19, 6, 'Thiết kế database', 'Công việc: Thiết kế database', 'doing', 'medium', '2027-01-08 17:00:00'),
(5, 20, 7, 'Soạn từ vựng tuần 1', 'Công việc: Soạn từ vựng tuần 1', 'done', 'high', '2027-01-09 17:00:00'),
(6, 21, 8, 'Đặt địa điểm', 'Công việc: Đặt địa điểm', 'todo', 'low', '2027-01-10 17:00:00'),
(7, 22, 9, 'Vẽ logo', 'Công việc: Vẽ logo', 'doing', 'medium', '2027-01-11 17:00:00'),
(8, 23, 10, 'Viết API đăng nhập', 'Công việc: Viết API đăng nhập', 'done', 'high', '2027-01-12 17:00:00'),
(9, 24, 11, 'Viết test case', 'Công việc: Viết test case', 'todo', 'low', '2027-01-13 17:00:00'),
(10, 25, 12, 'Đăng ký sân', 'Công việc: Đăng ký sân', 'doing', 'medium', '2027-01-14 17:00:00'),
(11, 26, 13, 'Tổng hợp tài liệu', 'Công việc: Tổng hợp tài liệu', 'done', 'high', '2027-01-15 17:00:00'),
(12, 27, 14, 'Lập danh sách tình nguyện viên', 'Công việc: Lập danh sách tình nguyện viên', 'todo', 'low', '2027-01-16 17:00:00'),
(13, 28, 2, 'Viết bài giới thiệu', 'Công việc: Viết bài giới thiệu', 'doing', 'medium', '2027-01-17 17:00:00'),
(14, 29, 3, 'Khảo sát thị trường', 'Công việc: Khảo sát thị trường', 'done', 'high', '2027-01-18 17:00:00'),
(15, 30, 4, 'Thu quỹ lớp', 'Công việc: Thu quỹ lớp', 'todo', 'low', '2027-01-19 17:00:00');
-- Mỗi việc có tối đa một người được giao. Rời nhóm sẽ xóa phân công.
CREATE TABLE task_assignments (
  task_id BIGINT UNSIGNED PRIMARY KEY,
  workspace_id BIGINT UNSIGNED NOT NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (task_id, workspace_id) REFERENCES tasks(id, workspace_id) ON DELETE CASCADE,
  FOREIGN KEY (workspace_id, user_id) REFERENCES workspace_user(workspace_id, user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO task_assignments (task_id, workspace_id, user_id) VALUES
(1, 16, 4),
(2, 17, 5),
(3, 18, 6),
(4, 19, 7),
(5, 20, 8),
(6, 21, 9),
(7, 22, 10),
(8, 23, 11),
(9, 24, 12),
(10, 25, 13),
(11, 26, 14),
(12, 27, 2),
(13, 28, 3),
(14, 29, 4),
(15, 30, 5);

-- comments: 15 dòng
CREATE TABLE comments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  task_id BIGINT UNSIGNED NULL,
  workspace_id BIGINT UNSIGNED NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
  FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
  INDEX (workspace_id, id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO comments (id, task_id, user_id, content) VALUES
(1, 1, 4, 'Đã làm được một nửa.'),
(2, 2, 5, 'Nhờ mọi người góp ý.'),
(3, 3, 6, 'Xong phần đầu rồi.'),
(4, 4, 7, 'Cần thêm tài liệu.'),
(5, 5, 8, 'Mình nhận việc này nhé.'),
(6, 6, 9, 'Đã làm được một nửa.'),
(7, 7, 10, 'Nhờ mọi người góp ý.'),
(8, 8, 11, 'Xong phần đầu rồi.'),
(9, 9, 12, 'Cần thêm tài liệu.'),
(10, 10, 13, 'Mình nhận việc này nhé.'),
(11, 11, 14, 'Đã làm được một nửa.'),
(12, 12, 2, 'Nhờ mọi người góp ý.'),
(13, 13, 3, 'Xong phần đầu rồi.'),
(14, 14, 4, 'Cần thêm tài liệu.'),
(15, 15, 5, 'Mình nhận việc này nhé.');

-- documents: 15 dòng
CREATE TABLE documents (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  workspace_id BIGINT UNSIGNED NOT NULL,
  task_id BIGINT UNSIGNED NULL,
  uploaded_by BIGINT UNSIGNED NOT NULL,
  name VARCHAR(255) NOT NULL,
  path VARCHAR(255) NOT NULL,
  size BIGINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE SET NULL,
  FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO documents (id, workspace_id, task_id, uploaded_by, name, path, size) VALUES
(1, 16, 1, 3, 'tai-lieu-1.pdf', 'documents/tai-lieu-1.pdf', 105000),
(2, 17, 2, 4, 'tai-lieu-2.pdf', 'documents/tai-lieu-2.pdf', 110000),
(3, 18, 3, 5, 'tai-lieu-3.pdf', 'documents/tai-lieu-3.pdf', 115000),
(4, 19, 4, 6, 'tai-lieu-4.pdf', 'documents/tai-lieu-4.pdf', 120000),
(5, 20, 5, 7, 'tai-lieu-5.pdf', 'documents/tai-lieu-5.pdf', 125000),
(6, 21, 6, 8, 'tai-lieu-6.pdf', 'documents/tai-lieu-6.pdf', 130000),
(7, 22, 7, 9, 'tai-lieu-7.pdf', 'documents/tai-lieu-7.pdf', 135000),
(8, 23, 8, 10, 'tai-lieu-8.pdf', 'documents/tai-lieu-8.pdf', 140000),
(9, 24, 9, 11, 'tai-lieu-9.pdf', 'documents/tai-lieu-9.pdf', 145000),
(10, 25, 10, 12, 'tai-lieu-10.pdf', 'documents/tai-lieu-10.pdf', 150000),
(11, 26, 11, 13, 'tai-lieu-11.pdf', 'documents/tai-lieu-11.pdf', 155000),
(12, 27, 12, 14, 'tai-lieu-12.pdf', 'documents/tai-lieu-12.pdf', 160000),
(13, 28, 13, 2, 'tai-lieu-13.pdf', 'documents/tai-lieu-13.pdf', 165000),
(14, 29, 14, 3, 'tai-lieu-14.pdf', 'documents/tai-lieu-14.pdf', 170000),
(15, 30, 15, 4, 'tai-lieu-15.pdf', 'documents/tai-lieu-15.pdf', 175000);

-- Lịch riêng của từng tài khoản.
CREATE TABLE calendars (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(100) NOT NULL,
  color VARCHAR(7) NOT NULL DEFAULT '#1a73e8',
  is_default TINYINT(1) NOT NULL DEFAULT 0,
  is_visible TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO calendars (id, user_id, name, color, is_default, is_visible) VALUES
(1, 1, 'Cá nhân', '#d93025', 1, 1),
(2, 2, 'Cá nhân', '#188038', 1, 1),
(3, 3, 'Cá nhân', '#f9ab00', 1, 1),
(4, 4, 'Cá nhân', '#9334e6', 1, 1),
(5, 5, 'Cá nhân', '#1a73e8', 1, 1),
(6, 6, 'Cá nhân', '#d93025', 1, 1),
(7, 7, 'Cá nhân', '#188038', 1, 1),
(8, 8, 'Cá nhân', '#f9ab00', 1, 1),
(9, 9, 'Cá nhân', '#9334e6', 1, 1),
(10, 10, 'Cá nhân', '#1a73e8', 1, 1),
(11, 11, 'Cá nhân', '#d93025', 1, 1),
(12, 12, 'Cá nhân', '#188038', 1, 1),
(13, 13, 'Cá nhân', '#f9ab00', 1, 1),
(14, 14, 'Cá nhân', '#9334e6', 1, 1),
(15, 15, 'Cá nhân', '#1a73e8', 1, 1);

-- events: 15 dòng
CREATE TABLE events (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  calendar_id BIGINT UNSIGNED NOT NULL,
  type VARCHAR(10) NOT NULL DEFAULT 'event',
  status VARCHAR(20) NOT NULL DEFAULT 'todo',
  title VARCHAR(255) NOT NULL,
  description TEXT NULL,
  location VARCHAR(255) NULL,
  start_at DATETIME NOT NULL,
  end_at DATETIME NOT NULL,
  all_day TINYINT(1) NOT NULL DEFAULT 0,
  color VARCHAR(7) NULL,
  repeat_type VARCHAR(10) NOT NULL DEFAULT 'none',
  repeat_interval SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  repeat_until DATE NULL,
  completed_at DATETIME NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CHECK (type IN ('event', 'task')),
  CHECK (status IN ('todo', 'doing', 'done')),
  CHECK (end_at >= start_at),
  CHECK (repeat_interval >= 1),
  INDEX (calendar_id, start_at),
  FOREIGN KEY (calendar_id) REFERENCES calendars(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO events (id, calendar_id, type, title, description, location, start_at, end_at, all_day, repeat_type, repeat_interval, repeat_until, completed_at) VALUES
(1, 2, 'event', 'Học Lập trình di động', 'Học Lập trình di động', 'Phòng A1', '2027-01-04 08:00:00', '2027-01-04 10:00:00', 0, 'weekly', 1, NULL, NULL),
(2, 2, 'task', 'Nộp báo cáo tuần', 'Nộp báo cáo tuần', NULL, '2027-01-05 09:00:00', '2027-01-05 09:00:00', 0, 'weekly', 1, NULL, NULL),
(3, 2, 'event', 'Họp nhóm đồ án', 'Họp nhóm đồ án', 'Phòng A1', '2027-01-06 10:00:00', '2027-01-06 12:00:00', 0, 'weekly', 1, NULL, NULL),
(4, 2, 'event', 'Tập thể dục', 'Tập thể dục', 'Phòng A1', '2027-01-07 11:00:00', '2027-01-07 13:00:00', 0, 'daily', 1, NULL, NULL),
(5, 2, 'task', 'Ôn tiếng Anh', 'Ôn tiếng Anh', NULL, '2027-01-08 12:00:00', '2027-01-08 12:00:00', 0, 'daily', 1, NULL, NULL),
(6, 3, 'event', 'Sinh nhật bạn', 'Sinh nhật bạn', 'Phòng A1', '2027-01-09 00:00:00', '2027-01-09 23:59:59', 1, 'yearly', 1, NULL, NULL),
(7, 3, 'task', 'Đóng tiền điện', 'Đóng tiền điện', NULL, '2027-01-10 14:00:00', '2027-01-10 14:00:00', 0, 'monthly', 1, NULL, NULL),
(8, 3, 'event', 'Đi khám răng', 'Đi khám răng', 'Phòng A1', '2027-01-11 15:00:00', '2027-01-11 17:00:00', 0, 'none', 1, NULL, NULL),
(9, 3, 'task', 'Mua sách', 'Mua sách', NULL, '2027-01-12 16:00:00', '2027-01-12 16:00:00', 0, 'none', 1, NULL, NULL),
(10, 4, 'event', 'Xem phim', 'Xem phim', 'Phòng A1', '2027-01-13 07:00:00', '2027-01-13 09:00:00', 0, 'none', 1, NULL, NULL),
(11, 4, 'task', 'Dọn phòng', 'Dọn phòng', NULL, '2027-01-14 08:00:00', '2027-01-14 08:00:00', 0, 'weekly', 1, NULL, NULL),
(12, 5, 'event', 'Thi cuối kỳ', 'Thi cuối kỳ', 'Phòng A1', '2027-01-15 09:00:00', '2027-01-15 11:00:00', 0, 'none', 1, NULL, NULL),
(13, 6, 'task', 'Chuẩn bị slide', 'Chuẩn bị slide', NULL, '2027-01-16 10:00:00', '2027-01-16 10:00:00', 0, 'none', 1, NULL, NULL),
(14, 7, 'event', 'Về quê', 'Về quê', 'Phòng A1', '2027-01-17 00:00:00', '2027-01-17 23:59:59', 1, 'none', 1, NULL, NULL),
(15, 8, 'task', 'Gia hạn thẻ thư viện', 'Gia hạn thẻ thư viện', NULL, '2027-01-18 12:00:00', '2027-01-18 12:00:00', 0, 'monthly', 1, NULL, NULL);

-- event_steps: 15 dòng
CREATE TABLE event_steps (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  event_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(255) NOT NULL,
  is_done TINYINT(1) NOT NULL DEFAULT 0,
  position INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO event_steps (id, event_id, title, is_done, position) VALUES
(1, 2, 'Bước 1', 0, 0),
(2, 5, 'Bước 1', 0, 0),
(3, 7, 'Bước 1', 0, 0),
(4, 9, 'Bước 1', 0, 0),
(5, 11, 'Bước 1', 0, 0),
(6, 13, 'Bước 1', 0, 0),
(7, 15, 'Bước 1', 0, 0),
(8, 2, 'Bước 2', 0, 1),
(9, 5, 'Bước 2', 0, 1),
(10, 7, 'Bước 2', 0, 1),
(11, 9, 'Bước 2', 0, 1),
(12, 11, 'Bước 2', 0, 1),
(13, 13, 'Bước 2', 0, 1),
(14, 15, 'Bước 2', 0, 1),
(15, 2, 'Bước 3', 0, 2);

-- event_reminders: 15 dòng
CREATE TABLE event_reminders (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  event_id BIGINT UNSIGNED NOT NULL,
  minutes_before INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO event_reminders (id, event_id, minutes_before) VALUES
(1, 1, 30),
(2, 2, 60),
(3, 3, 1440),
(4, 4, 0),
(5, 5, 10),
(6, 6, 30),
(7, 7, 60),
(8, 8, 1440),
(9, 9, 0),
(10, 10, 10),
(11, 11, 30),
(12, 12, 60),
(13, 13, 1440),
(14, 14, 0),
(15, 15, 10);

-- event_exceptions: 15 dòng
CREATE TABLE event_exceptions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  event_id BIGINT UNSIGNED NOT NULL,
  occurrence_date DATE NOT NULL,
  is_cancelled TINYINT(1) NOT NULL DEFAULT 0,
  is_completed TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE (event_id, occurrence_date),
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO event_exceptions (id, event_id, occurrence_date, is_cancelled, is_completed) VALUES
(1, 1, '2027-01-11', 1, 0),
(2, 2, '2027-01-12', 0, 1),
(3, 3, '2027-01-13', 1, 0),
(4, 4, '2027-01-08', 1, 0),
(5, 5, '2027-01-09', 0, 1),
(6, 11, '2027-01-21', 0, 1),
(7, 1, '2027-01-18', 1, 0),
(8, 2, '2027-01-19', 0, 1),
(9, 3, '2027-01-20', 1, 0),
(10, 4, '2027-01-09', 1, 0),
(11, 5, '2027-01-10', 0, 1),
(12, 11, '2027-01-28', 0, 1),
(13, 1, '2027-01-25', 1, 0),
(14, 2, '2027-01-26', 0, 1),
(15, 3, '2027-01-27', 1, 0);

-- Ví dụ việc cá nhân đã hoàn thành.
UPDATE events SET completed_at = '2027-01-12 17:00:00' WHERE id = 9 AND type = 'task';
UPDATE events SET status = 'done' WHERE type = 'task' AND completed_at IS NOT NULL;
-- Metadata tài liệu cá nhân mẫu. Cần file tương ứng để tải về.
INSERT INTO documents (workspace_id, task_id, uploaded_by, name, path, size) VALUES
(2, NULL, 2, 'Ghi chú cá nhân.pdf', 'documents/personal-notes.pdf', 1024),
(3, NULL, 3, 'Tài liệu học tập.pdf', 'documents/study-notes.pdf', 2048);

