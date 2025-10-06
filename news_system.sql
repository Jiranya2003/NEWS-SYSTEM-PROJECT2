CREATE TABLE `category` (
  `Category_Id` int(11) NOT NULL,
  `Category_Name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_thai_520_w2;

INSERT INTO `category` (`Category_Id`, `Category_Name`) VALUES
(1, 'กิจกรรม'),
(2, 'ทุนการศึกษา'),
(3, 'รางวัล'),
(4, 'สัมมนา'),
(5, 'วิชาการ'),
(6, 'ทั่วไป'),
(7, 'อื่นๆ');

CREATE TABLE `eila` (
  `Employee_Id` int(11) NOT NULL,
  `Username` varchar(50) NOT NULL,
  `Firstname` varchar(50) DEFAULT NULL,
  `Lastname` varchar(50) DEFAULT NULL,
  `Email` varchar(255) DEFAULT NULL,
  `Password` varchar(255) DEFAULT NULL,
  `Phone` varchar(15) DEFAULT NULL,
  `Role_Id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_thai_520_w2;

INSERT INTO `eila` (`Employee_Id`, `Username`, `Firstname`, `Lastname`, `Email`, `Password`, `Phone`, `Role_Id`) VALUES
(1, 'admin', 'Areeda', 'Ch', 'areedache31@gmail.com', '81dc9bdb52d04dc20036dbd8313ed055', '0650363153', 1),
(2, 'areeda', 'Areeda', 'Chemamah', '6510210624@psu.ac.th', '099ebea48ea9666a7da2177267983138', '0650363153', 2),
(3, 'jiranya', 'Jiranya', 'Dinteb', '31juld@gmail.com', '96e79218965eb72c92a549dd5a330112', '0943021532', 3),
(4, 'jsmith', 'John', 'Smith', 'john.smith@example.com', 'e10adc3949ba59abbe56e057f20f883e', '0912345678', 3),
(5, 'awilson', 'Alice', 'Wilson', 'alice.wilson@example.com', 'e10adc3949ba59abbe56e057f20f883e', '0923456789', 2),
(6, 'mjohnson', 'Michael', 'Johnson', 'michael.johnson@example.com', 'e10adc3949ba59abbe56e057f20f883e', '0934567890', NULL),
(7, 'emartin', 'Emma', 'Martin', 'emma.martin@example.com', 'e10adc3949ba59abbe56e057f20f883e', '0945678901', NULL),
(8, 'dlee', 'David', 'Lee', 'david.lee@example.com', 'e10adc3949ba59abbe56e057f20f883e', '0956789012', NULL);

CREATE TABLE `news` (
  `News_Id` int(11) NOT NULL,
  `News_Name` varchar(50) NOT NULL,
  `Details` text NOT NULL,
  `Publish_Date` date DEFAULT NULL,
  `Event_Start` date DEFAULT NULL,
  `Event_End` date DEFAULT NULL,
  `Time_Start` time DEFAULT NULL,
  `Time_End` time DEFAULT NULL,
  `Location` varchar(255) DEFAULT NULL,
  `Request_Design` tinyint(1) DEFAULT NULL,
  `Submitter_Id` int(11) DEFAULT NULL,
  `Editor_Id` int(11) DEFAULT NULL,
  `Status_Id` int(11) DEFAULT NULL,
  `Tone_Id` int(11) DEFAULT NULL,
  `Submit_Date` date NOT NULL DEFAULT curdate(),
  `Feedback_Notes` text DEFAULT NULL,
  `Editor_Notes` text DEFAULT NULL,
  `Updated_At` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `Deadline` date DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_thai_520_w2;

INSERT INTO `news` (`News_Id`, `News_Name`, `Details`, `Publish_Date`, `Event_Start`, `Event_End`, `Time_Start`, `Time_End`, `Location`, `Request_Design`, `Submitter_Id`, `Editor_Id`, `Status_Id`, `Tone_Id`, `Submit_Date`, `Feedback_Notes`, `Editor_Notes`, `Updated_At`, `Deadline`) VALUES
(3, 'งานสัมมนาด้านเทคโนโลยีสารสนเทศ', 'เชิญชวนเข้าร่วมงานสัมมนาเรื่องเทคโนโลยีสารสนเทศประจำปี 2025 เพื่อแลกเปลี่ยนความรู้และประสบการณ์', '2025-10-06', '2025-08-30', '2025-08-31', '09:00:00', '16:00:00', 'ห้องประชุมใหญ่ อาคารเทคโนโลยีสารสนเทศ', 1, 3, 2, 6, 2, '2025-08-14', 'เนื้อหาเพิ่มเติม', 'แก้ไฟล์ใหม่แล้ว', '2025-10-05 02:51:35', '2025-10-04'),
(4, 'งานแนะแนวการศึกษาต่อ', 'งานแนะแนวเพื่อให้ข้อมูลนักศึกษาเกี่ยวกับทุนและการศึกษาต่อระดับปริญญาโทในต่างประเทศ', '2025-10-08', '2025-09-09', '2025-09-09', '13:00:00', '16:00:00', 'ห้องสัมมนา อาคารเรียนรวม', 1, 3, 2, 2, 4, '2025-08-15', NULL, NULL, '2025-10-05 02:54:22', '2025-10-05'),
(5, 'มอบรางวัลบุคลากรดีเด่นประจำปี 2025', 'กองทรัพยากรบุคคลขอเชิญชวนร่วมแสดงความยินดีแก่บุคลากรที่ได้รับรางวัลบุคลากรดีเด่นประจำปี 2025 โดยมีการประกาศรายชื่อและพิธีมอบรางวัลอย่างเป็นทางการ เพื่อเป็นขวัญและกำลังใจแก่เจ้าหน้าที่ผู้มีผลงานดีเด่น', '2025-10-10', '2025-09-07', '2025-09-07', '13:00:00', '15:00:00', 'ห้องประชุมอาคารสำนักงานอธิการบดี', 1, 3, 2, 2, 2, '2025-08-17', NULL, NULL, '2025-10-05 02:54:32', '2025-10-07'),
(8, 'เช็ค', 'เช็คระบบฝากข่าว', '2025-10-11', '2025-07-11', '2025-07-11', '15:00:00', '17:00:00', 'BSc409', 1, 3, 4, 2, 1, '2025-08-17', NULL, NULL, '2025-10-05 01:24:53', '2025-10-08'),
(12, 'นำเสนอโปรเจ็ค2', 'นำเสนอ', '2025-10-12', '2025-08-22', '2025-08-22', '13:00:00', '16:00:00', 'BSc409', 0, 3, 2, 2, NULL, '2025-08-20', NULL, NULL, '2025-10-05 02:54:01', '2025-10-09');

CREATE TABLE `news_category` (
  `News_Id` int(11) NOT NULL,
  `Category_Id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_thai_520_w2;

INSERT INTO `news_category` (`News_Id`, `Category_Id`) VALUES
(3, 1),
(4, 2),
(4, 4),
(5, 1),
(5, 3),
(5, 6),
(8, 6),
(12, 1);

CREATE TABLE `news_file` (
  `File_Id` int(11) NOT NULL,
  `File_Name` varchar(50) DEFAULT NULL,
  `File_Path` varchar(255) DEFAULT NULL,
  `News_Id` int(11) DEFAULT NULL,
  `Uploader_Id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_thai_520_w2;

INSERT INTO `news_file` (`File_Id`, `File_Name`, `File_Path`, `News_Id`, `Uploader_Id`) VALUES
(17, '1-BDA.pdf', 'uploads\\1-BDA-1755602942674.pdf', 8, 3),
(18, 'Sys-Archi.png', 'uploads\\Sys-Archi-1755602942855.png', 8, 3),
(19, 'Proposal_G06.pdf', 'uploads\\Proposal_G06-1755608426930.pdf', 3, 3),
(20, 'draft proposal project.pdf', 'uploads\\draft proposal project-1755608480164.pdf', 4, 3),
(21, 'Lab11.pdf', 'uploads\\Lab11-1755608517352.pdf', 5, 3),
(22, '6510210624.webp', 'uploads\\6510210624-1755615571497.webp', 8, 3),
(41, 'Spark_6510210624.pdf', 'uploads/Spark_6510210624-1759605046023.pdf', 3, 2),
(44, 'DEVELOPMENT-OF-PUBLIC-RELATIONS-NEWS.pdf', 'uploads/DEVELOPMENT-OF-PUBLIC-RELATIONS-NEWS-1759624106308.pdf', 3, 3),
(45, 'Microsoft_Learn.pdf', 'uploads/Microsoft_Learn-1759632426088.pdf', 3, 2);

CREATE TABLE `news_platform` (
  `News_Id` int(11) NOT NULL,
  `Platform_Id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_thai_520_w2;

INSERT INTO `news_platform` (`News_Id`, `Platform_Id`) VALUES
(3, 1),
(3, 2),
(4, 1),
(4, 2),
(4, 3),
(5, 1),
(5, 2),
(8, 4),
(12, 2);

CREATE TABLE `news_target` (
  `News_Id` int(11) NOT NULL,
  `Target_Id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_thai_520_w2;

INSERT INTO `news_target` (`News_Id`, `Target_Id`) VALUES
(3, 1),
(3, 2),
(4, 1),
(4, 2),
(5, 1),
(8, 1),
(12, 1),
(12, 2);

CREATE TABLE `platform` (
  `Platform_Id` int(11) NOT NULL,
  `Platform_Name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_thai_520_w2;

INSERT INTO `platform` (`Platform_Id`, `Platform_Name`) VALUES
(1, 'Facebook'),
(2, 'Website'),
(3, 'Email'),
(4, 'e-Document');

CREATE TABLE `poster_tone` (
  `Tone_Id` int(11) NOT NULL,
  `Tone_Name` varchar(50) NOT NULL,
  `Tone_Color` varchar(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_thai_520_w2;

INSERT INTO `poster_tone` (`Tone_Id`, `Tone_Name`, `Tone_Color`) VALUES
(1, 'Warm Tone', '#FF6666'),
(2, 'Cool Tone', '#66CCFF'),
(3, 'Neutral Tone', '#CCCCCC'),
(4, 'Pastel Tone', '#FFCCFF'),
(5, 'Specify the color', NULL);

CREATE TABLE `role` (
  `Role_Id` int(11) NOT NULL,
  `Role_Name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_thai_520_w2;

INSERT INTO `role` (`Role_Id`, `Role_Name`) VALUES
(1, 'Admin'),
(2, 'Editor'),
(3, 'Submitter');

CREATE TABLE `status` (
  `Status_Id` int(11) NOT NULL,
  `Status_Name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_thai_520_w2;

INSERT INTO `status` (`Status_Id`, `Status_Name`) VALUES
(1, 'รอมอบหมาย'),
(2, 'มอบหมายแล้ว'),
(3, 'กำลังทำ'),
(4, 'รอการตอบกลับ'),
(5, 'รอเผยแพร่'),
(6, 'เสร็จสิ้น'),
(7, 'รอการแก้ไข');

CREATE TABLE `target` (
  `Target_Id` int(11) NOT NULL,
  `Target_Name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_thai_520_w2;

INSERT INTO `target` (`Target_Id`, `Target_Name`) VALUES
(1, 'นักศึกษา'),
(2, 'บุคลากร');

CREATE TABLE `user` (
  `User_Id` int(11) NOT NULL,
  `Username` varchar(50) NOT NULL,
  `Firstname` varchar(50) DEFAULT NULL,
  `Lastname` varchar(50) DEFAULT NULL,
  `Email` varchar(255) DEFAULT NULL,
  `PASSWORD` varchar(255) DEFAULT NULL,
  `Phone` varchar(15) DEFAULT NULL,
  `Role_Id` int(11) DEFAULT NULL,
  `Employee_Id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_thai_520_w2;

INSERT INTO `user` (`User_Id`, `Username`, `Firstname`, `Lastname`, `Email`, `PASSWORD`, `Phone`, `Role_Id`, `Employee_Id`) VALUES
(1, 'admin', 'Areeda', 'Ch', 'areedache31@gmail.com', '81dc9bdb52d04dc20036dbd8313ed055', '0650363153', 1, 1),
(2, 'areeda', 'Areeda', 'Chemamah', '6510210624@psu.ac.th', '099ebea48ea9666a7da2177267983138', '0650363153', 2, 2),
(3, 'jiranya', 'Jiranya', 'Dinteb', '31juld@gmail.com', '96e79218965eb72c92a549dd5a330112', '0943021532', 3, 3),
(4, 'awilson', 'Alice', 'Wilson', 'alice.wilson@example.com', 'e10adc3949ba59abbe56e057f20f883e', '0923456789', 2, 5),
(9, 'jsmith', 'John', 'Smith', 'john.smith@example.com', 'e10adc3949ba59abbe56e057f20f883e', '0912345678', 3, 4);


ALTER TABLE `category`
  ADD PRIMARY KEY (`Category_Id`);

ALTER TABLE `eila`
  ADD PRIMARY KEY (`Employee_Id`),
  ADD UNIQUE KEY `Username` (`Username`),
  ADD KEY `Role_Id` (`Role_Id`);

ALTER TABLE `news`
  ADD PRIMARY KEY (`News_Id`),
  ADD KEY `Summitter_Id` (`Submitter_Id`),
  ADD KEY `PRTeam_Id` (`Editor_Id`),
  ADD KEY `Status_Id` (`Status_Id`),
  ADD KEY `Tone_Id` (`Tone_Id`);

ALTER TABLE `news_category`
  ADD PRIMARY KEY (`News_Id`,`Category_Id`),
  ADD KEY `Category_Id` (`Category_Id`);

ALTER TABLE `news_file`
  ADD PRIMARY KEY (`File_Id`),
  ADD KEY `News_Id` (`News_Id`),
  ADD KEY `fk_news_file_uploader` (`Uploader_Id`);

ALTER TABLE `news_platform`
  ADD PRIMARY KEY (`News_Id`,`Platform_Id`),
  ADD KEY `Platform_Id` (`Platform_Id`);

ALTER TABLE `news_target`
  ADD PRIMARY KEY (`News_Id`,`Target_Id`),
  ADD KEY `Target_Id` (`Target_Id`);

ALTER TABLE `platform`
  ADD PRIMARY KEY (`Platform_Id`);

ALTER TABLE `poster_tone`
  ADD PRIMARY KEY (`Tone_Id`);

ALTER TABLE `role`
  ADD PRIMARY KEY (`Role_Id`);

ALTER TABLE `status`
  ADD PRIMARY KEY (`Status_Id`);

ALTER TABLE `target`
  ADD PRIMARY KEY (`Target_Id`);

ALTER TABLE `user`
  ADD PRIMARY KEY (`User_Id`),
  ADD UNIQUE KEY `Username` (`Username`),
  ADD KEY `Role_Id` (`Role_Id`),
  ADD KEY `user_ibfk_2` (`Employee_Id`);


ALTER TABLE `category`
  MODIFY `Category_Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

ALTER TABLE `eila`
  MODIFY `Employee_Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

ALTER TABLE `news`
  MODIFY `News_Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

ALTER TABLE `news_file`
  MODIFY `File_Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=46;

ALTER TABLE `platform`
  MODIFY `Platform_Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

ALTER TABLE `poster_tone`
  MODIFY `Tone_Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

ALTER TABLE `role`
  MODIFY `Role_Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

ALTER TABLE `status`
  MODIFY `Status_Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

ALTER TABLE `target`
  MODIFY `Target_Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

ALTER TABLE `user`
  MODIFY `User_Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;


ALTER TABLE `news`
  ADD CONSTRAINT `news_ibfk_2` FOREIGN KEY (`Submitter_Id`) REFERENCES `user` (`User_Id`),
  ADD CONSTRAINT `news_ibfk_3` FOREIGN KEY (`Editor_Id`) REFERENCES `user` (`User_Id`),
  ADD CONSTRAINT `news_ibfk_4` FOREIGN KEY (`Status_Id`) REFERENCES `status` (`Status_Id`),
  ADD CONSTRAINT `news_ibfk_5` FOREIGN KEY (`Tone_Id`) REFERENCES `poster_tone` (`Tone_Id`);

ALTER TABLE `news_category`
  ADD CONSTRAINT `news_category_ibfk_1` FOREIGN KEY (`News_Id`) REFERENCES `news` (`News_Id`) ON DELETE CASCADE,
  ADD CONSTRAINT `news_category_ibfk_2` FOREIGN KEY (`Category_Id`) REFERENCES `category` (`Category_Id`) ON DELETE CASCADE;

ALTER TABLE `news_file`
  ADD CONSTRAINT `fk_news_file_uploader` FOREIGN KEY (`Uploader_Id`) REFERENCES `user` (`User_Id`),
  ADD CONSTRAINT `news_file_ibfk_1` FOREIGN KEY (`News_Id`) REFERENCES `news` (`News_Id`) ON DELETE CASCADE;

ALTER TABLE `news_platform`
  ADD CONSTRAINT `news_platform_ibfk_1` FOREIGN KEY (`News_Id`) REFERENCES `news` (`News_Id`) ON DELETE CASCADE,
  ADD CONSTRAINT `news_platform_ibfk_2` FOREIGN KEY (`Platform_Id`) REFERENCES `platform` (`Platform_Id`) ON DELETE CASCADE;

ALTER TABLE `news_target`
  ADD CONSTRAINT `news_target_ibfk_1` FOREIGN KEY (`News_Id`) REFERENCES `news` (`News_Id`) ON DELETE CASCADE,
  ADD CONSTRAINT `news_target_ibfk_2` FOREIGN KEY (`Target_Id`) REFERENCES `target` (`Target_Id`) ON DELETE CASCADE;

ALTER TABLE `user`
  ADD CONSTRAINT `user_ibfk_1` FOREIGN KEY (`Role_Id`) REFERENCES `role` (`Role_Id`),
  ADD CONSTRAINT `user_ibfk_2` FOREIGN KEY (`Employee_Id`) REFERENCES `eila` (`Employee_Id`);