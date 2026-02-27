/*
 Navicat Premium Data Transfer

 Source Server         : POSTGRE-RTDS
 Source Server Type    : PostgreSQL
 Source Server Version : 130023 (130023)
 Source Host           : 31.97.72.80:5432
 Source Catalog        : rtds2026_DB_TRIAL
 Source Schema         : public

 Target Server Type    : PostgreSQL
 Target Server Version : 130023 (130023)
 File Encoding         : 65001

 Date: 20/02/2026 03:35:31
*/


-- ----------------------------
-- Table structure for chat
-- ----------------------------
DROP TABLE IF EXISTS "public"."chat";
CREATE TABLE "public"."chat" (
  "id_chat" varchar(50) COLLATE "pg_catalog"."default" NOT NULL,
  "timestamp" timestamp(6) DEFAULT CURRENT_TIMESTAMP,
  "tanggal" date DEFAULT CURRENT_DATE,
  "pelapor" varchar(50) COLLATE "pg_catalog"."default",
  "aplikasi" varchar(100) COLLATE "pg_catalog"."default",
  "nomer_aplikasi" varchar(100) COLLATE "pg_catalog"."default",
  "laporan" text COLLATE "pg_catalog"."default",
  "foto_laporan" text COLLATE "pg_catalog"."default",
  "lokasi" text COLLATE "pg_catalog"."default",
  "email_user" varchar(255) COLLATE "pg_catalog"."default",
  "admin" varchar(50) COLLATE "pg_catalog"."default",
  "penyelesaian" text COLLATE "pg_catalog"."default",
  "status" varchar(50) COLLATE "pg_catalog"."default",
  "lokasi_selesai" text COLLATE "pg_catalog"."default",
  "email_user_selesai" varchar(255) COLLATE "pg_catalog"."default"
)
;

-- ----------------------------
-- Records of chat
-- ----------------------------
INSERT INTO "public"."chat" VALUES ('CHAT202620001', '2026-02-16 09:17:18', '2026-02-16', 'USR004', 'APN', '001', 'ERROR', 'chat_Images/CHAT202620001.foto_laporan.021746.jpg', '-7.353154, 110.303000', 'yoshi.invata@gmail.com', NULL, NULL, NULL, '-7.353154, 110.303000', 'yoshi.invata@gmail.com');

-- ----------------------------
-- Table structure for panen
-- ----------------------------
DROP TABLE IF EXISTS "public"."panen";
CREATE TABLE "public"."panen" (
  "ntr_panen" varchar(50) COLLATE "pg_catalog"."default" NOT NULL,
  "timestamp" timestamp(6) DEFAULT CURRENT_TIMESTAMP,
  "tanggal" date NOT NULL,
  "petugas" varchar(50) COLLATE "pg_catalog"."default",
  "afdeling" varchar(50) COLLATE "pg_catalog"."default",
  "jumlah_tenaga_kerja" int4,
  "luas_panen" numeric(10,2),
  "tandan_panen" int4,
  "brondol_panen" int4,
  "keterangan" text COLLATE "pg_catalog"."default",
  "lokasi" text COLLATE "pg_catalog"."default",
  "nama_pt" varchar(100) COLLATE "pg_catalog"."default",
  "regional" varchar(100) COLLATE "pg_catalog"."default",
  "email_user" varchar(255) COLLATE "pg_catalog"."default",
  "id" char(36) COLLATE "pg_catalog"."default" NOT NULL
)
;

-- ----------------------------
-- Records of panen
-- ----------------------------
INSERT INTO "public"."panen" VALUES ('TRP202620001', '2026-02-15 08:41:17', '2026-02-15', 'USR004', '300', 10, 100.00, 50, 30, 'testing', '-7.353154, 110.303000', 'PT. KSK', 'REGIONAL 2', 'yoshi.invata@gmail.com', '2e7238d8                            ');
INSERT INTO "public"."panen" VALUES ('TRP202620002', '2026-02-15 08:42:57', '2026-02-15', 'USR003', '500', 10, 50.00, 45, 15, 'testing 2', '-7.353154, 110.303000', 'PT. KSK', 'REGIONAL 2', 'yoshi.invata@gmail.com', '25f0d2d7                            ');

-- ----------------------------
-- Table structure for rekanan
-- ----------------------------
DROP TABLE IF EXISTS "public"."rekanan";
CREATE TABLE "public"."rekanan" (
  "id_rekanan" varchar(50) COLLATE "pg_catalog"."default" NOT NULL,
  "jenis_rekanan" varchar(100) COLLATE "pg_catalog"."default",
  "nama_pks" varchar(255) COLLATE "pg_catalog"."default",
  "alamat" text COLLATE "pg_catalog"."default",
  "no_hp" varchar(20) COLLATE "pg_catalog"."default",
  "email" varchar(255) COLLATE "pg_catalog"."default",
  "latlong" text COLLATE "pg_catalog"."default"
)
;

-- ----------------------------
-- Records of rekanan
-- ----------------------------

-- ----------------------------
-- Table structure for tbs_terima
-- ----------------------------
DROP TABLE IF EXISTS "public"."tbs_terima";
CREATE TABLE "public"."tbs_terima" (
  "ntr_terima" varchar(50) COLLATE "pg_catalog"."default" NOT NULL,
  "timestamp" timestamp(6) DEFAULT CURRENT_TIMESTAMP,
  "tanggal" date NOT NULL,
  "petugas" varchar(50) COLLATE "pg_catalog"."default",
  "ntr_kirim" varchar(50) COLLATE "pg_catalog"."default",
  "divisi_afdeling" varchar(50) COLLATE "pg_catalog"."default",
  "sopir" varchar(100) COLLATE "pg_catalog"."default",
  "unit" varchar(50) COLLATE "pg_catalog"."default",
  "nama_rekanan" varchar(50) COLLATE "pg_catalog"."default",
  "tandan_kirim" int4,
  "tandan_terima" int4,
  "brondol_kirim" int4,
  "brondol_terima" int4,
  "netto_kirim" numeric(12,2),
  "bruto" numeric(12,2),
  "tarra" numeric(12,2),
  "netto1" numeric(12,2),
  "potongan" numeric(12,2),
  "netto2" numeric(12,2),
  "foto_slip_timbang" text COLLATE "pg_catalog"."default",
  "keterangan" text COLLATE "pg_catalog"."default",
  "lokasi" text COLLATE "pg_catalog"."default",
  "nama_pt" varchar(100) COLLATE "pg_catalog"."default",
  "regional" varchar(100) COLLATE "pg_catalog"."default",
  "email_user" varchar(255) COLLATE "pg_catalog"."default",
  "harga" numeric(15,2),
  "total" numeric(15,2) NOT NULL,
  "id" char(36) COLLATE "pg_catalog"."default" NOT NULL
)
;

-- ----------------------------
-- Records of tbs_terima
-- ----------------------------

-- ----------------------------
-- Table structure for users
-- ----------------------------
DROP TABLE IF EXISTS "public"."users";
CREATE TABLE "public"."users" (
  "id_user" varchar(50) COLLATE "pg_catalog"."default" NOT NULL,
  "nama" varchar(255) COLLATE "pg_catalog"."default",
  "email" varchar(255) COLLATE "pg_catalog"."default",
  "alamat" text COLLATE "pg_catalog"."default",
  "no_telp" varchar(20) COLLATE "pg_catalog"."default",
  "wilayah_coverage" varchar(100) COLLATE "pg_catalog"."default",
  "level" varchar(50) COLLATE "pg_catalog"."default",
  "status" varchar(50) COLLATE "pg_catalog"."default",
  "perusahaan" varchar(100) COLLATE "pg_catalog"."default",
  "regional" varchar(100) COLLATE "pg_catalog"."default"
)
;

-- ----------------------------
-- Records of users
-- ----------------------------
INSERT INTO "public"."users" VALUES ('USR001', 'Master', 'apnksk26@gmail.com', NULL, NULL, NULL, 'ADMIN', 'AKTIF', 'PT. KSK', 'REGIONAL 2');
INSERT INTO "public"."users" VALUES ('USR002', 'Fernando DS', 'nandosuhendro@gmail.com', NULL, NULL, NULL, 'ADMIN', 'AKTIF', 'PT. KSK', 'REGIONAL 2');
INSERT INTO "public"."users" VALUES ('USR003', 'Ika Nova Hartadi', 'inhartadi@gmail.com', NULL, NULL, NULL, 'ADMIN', 'AKTIF', 'PT. KSK', 'REGIONAL 2');
INSERT INTO "public"."users" VALUES ('USR004', 'YOSHI', 'yoshi.invata@gmail.com', NULL, NULL, NULL, 'ADMIN', 'AKTIF', 'PT. KSK', 'REGIONAL 2');

-- ----------------------------
-- Function structure for generate_custom_id
-- ----------------------------
DROP FUNCTION IF EXISTS "public"."generate_custom_id"();
CREATE OR REPLACE FUNCTION "public"."generate_custom_id"()
  RETURNS "pg_catalog"."trigger" AS $BODY$
DECLARE
    new_id TEXT;
    prefix TEXT;
    seq_num INT;
BEGIN
    -- Determine prefix based on table
    IF TG_TABLE_NAME = 'panen' THEN
        prefix := 'TRP';
    ELSIF TG_TABLE_NAME = 'tbs_terima' THEN
        prefix := 'TRT';
    ELSIF TG_TABLE_NAME = 'chat' THEN
        prefix := 'CHAT';
    END IF;
    -- Calculate the sequence number (Count + 1)
    -- Note: Using COUNT(*) on large tables can be slow; for high volume, use a SEQUENCE.
    -- For AppSheet migration fidelity, we stick to row count logic here.
    EXECUTE format('SELECT count(*) FROM %I', TG_TABLE_NAME) INTO seq_num;
    seq_num := seq_num + 1;
    -- Format: PREFIX + YYYY + Month(1-12) + 4-digit Sequence
    -- Example: TRP + 2025 + 2 + 0001 -> TRP202520001
    new_id := prefix || TO_CHAR(NOW(), 'YYYY') || EXTRACT(MONTH FROM NOW())::TEXT || LPAD(seq_num::TEXT, 4, '0');
    -- Assign to the correct column
    IF TG_TABLE_NAME = 'panen' THEN
        NEW.ntr_panen := new_id;
    ELSIF TG_TABLE_NAME = 'tbs_terima' THEN
        NEW.ntr_terima := new_id;
    ELSIF TG_TABLE_NAME = 'chat' THEN
        NEW.id_chat := new_id;
    END IF;
    RETURN NEW;
END;
$BODY$
  LANGUAGE plpgsql VOLATILE
  COST 100;

-- ----------------------------
-- View structure for rekap_tonase_pks
-- ----------------------------
DROP VIEW IF EXISTS "public"."rekap_tonase_pks";
CREATE VIEW "public"."rekap_tonase_pks" AS  SELECT tbs_terima.tanggal,
    tbs_terima.regional,
    tbs_terima.nama_pt,
    tbs_terima.divisi_afdeling,
    sum(tbs_terima.netto2) AS total_netto2
   FROM tbs_terima
  GROUP BY tbs_terima.tanggal, tbs_terima.regional, tbs_terima.nama_pt, tbs_terima.divisi_afdeling;

-- ----------------------------
-- View structure for rekap_panen
-- ----------------------------
DROP VIEW IF EXISTS "public"."rekap_panen";
CREATE VIEW "public"."rekap_panen" AS  SELECT panen.tanggal,
    panen.regional,
    panen.nama_pt,
    panen.afdeling,
    sum(panen.tandan_panen) AS total_tandan,
    sum(panen.brondol_panen) AS total_brondol
   FROM panen
  GROUP BY panen.tanggal, panen.regional, panen.nama_pt, panen.afdeling;

-- ----------------------------
-- View structure for v_laporan_produksi
-- ----------------------------
DROP VIEW IF EXISTS "public"."v_laporan_produksi";
CREATE VIEW "public"."v_laporan_produksi" AS  WITH aggr_panen AS (
         SELECT panen.tanggal,
            panen.regional,
            panen.nama_pt,
            panen.afdeling,
            sum(panen.jumlah_tenaga_kerja) AS jumlah_tenaga_kerja,
            sum(panen.luas_panen) AS luas_panen,
            sum(panen.tandan_panen) AS tandan,
            sum(panen.brondol_panen) AS brondol
           FROM panen
          GROUP BY panen.tanggal, panen.regional, panen.nama_pt, panen.afdeling
        ), aggr_tbs AS (
         SELECT tbs_terima.tanggal,
            tbs_terima.regional,
            tbs_terima.nama_pt,
            tbs_terima.divisi_afdeling AS afdeling,
            sum(tbs_terima.tandan_terima) AS tandan_terima,
            sum(tbs_terima.brondol_terima) AS brondol_terima,
            sum(tbs_terima.netto2) AS tonase_pks
           FROM tbs_terima
          GROUP BY tbs_terima.tanggal, tbs_terima.regional, tbs_terima.nama_pt, tbs_terima.divisi_afdeling
        )
 SELECT COALESCE(p.tanggal, t.tanggal) AS tanggal,
    COALESCE(p.afdeling, t.afdeling) AS afdeling,
    COALESCE(p.jumlah_tenaga_kerja, 0::bigint) AS jumlah_tenaga_kerja,
    COALESCE(p.luas_panen, 0::numeric) AS luas_panen,
    COALESCE(p.tandan, 0::bigint) AS tandan,
    COALESCE(p.brondol, 0::bigint) AS brondol,
    COALESCE(t.tandan_terima, 0::bigint) AS tandan_terima,
    COALESCE(t.brondol_terima, 0::bigint) AS brondol_terima,
    COALESCE(t.tonase_pks, 0::numeric) AS tonase_pks,
        CASE
            WHEN COALESCE(t.tandan_terima, 0::bigint) > 0 THEN round(t.tonase_pks * 1000::numeric / t.tandan_terima::numeric, 2)
            ELSE 0::numeric
        END AS bjr,
        CASE
            WHEN COALESCE(p.luas_panen, 0::numeric) > 0::numeric THEN round(t.tonase_pks / p.luas_panen, 2)
            ELSE 0::numeric
        END AS ton_per_ha,
    COALESCE(p.regional, t.regional) AS regional,
    u.wilayah_coverage AS distrik,
    COALESCE(p.nama_pt, t.nama_pt) AS perusahaan
   FROM aggr_panen p
     FULL JOIN aggr_tbs t ON p.tanggal = t.tanggal AND p.regional::text = t.regional::text AND p.nama_pt::text = t.nama_pt::text AND p.afdeling::text = t.afdeling::text
     LEFT JOIN users u ON u.perusahaan::text = COALESCE(p.nama_pt, t.nama_pt)::text AND u.regional::text = COALESCE(p.regional, t.regional)::text AND u.level::text = 'manager'::text;

-- ----------------------------
-- View structure for v_aggr_panen
-- ----------------------------
DROP VIEW IF EXISTS "public"."v_aggr_panen";
CREATE VIEW "public"."v_aggr_panen" AS  SELECT panen.tanggal,
    panen.regional,
    panen.nama_pt,
    panen.afdeling,
    sum(panen.jumlah_tenaga_kerja) AS jumlah_tenaga_kerja,
    sum(panen.luas_panen) AS luas_panen,
    sum(panen.tandan_panen) AS tandan,
    sum(panen.brondol_panen) AS brondol
   FROM panen
  GROUP BY panen.tanggal, panen.regional, panen.nama_pt, panen.afdeling;

-- ----------------------------
-- View structure for v_aggr_tbs
-- ----------------------------
DROP VIEW IF EXISTS "public"."v_aggr_tbs";
CREATE VIEW "public"."v_aggr_tbs" AS  SELECT tbs_terima.tanggal,
    tbs_terima.regional,
    tbs_terima.nama_pt,
    tbs_terima.divisi_afdeling AS afdeling,
    sum(tbs_terima.tandan_terima) AS tandan_terima,
    sum(tbs_terima.brondol_terima) AS brondol_terima,
    sum(tbs_terima.netto2) AS tonase_pks
   FROM tbs_terima
  GROUP BY tbs_terima.tanggal, tbs_terima.regional, tbs_terima.nama_pt, tbs_terima.divisi_afdeling;

-- ----------------------------
-- Indexes structure for table chat
-- ----------------------------
CREATE INDEX "idx_chat_pelapor" ON "public"."chat" USING btree (
  "pelapor" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Triggers structure for table chat
-- ----------------------------
CREATE TRIGGER "trg_chat_id" BEFORE INSERT ON "public"."chat"
FOR EACH ROW
WHEN ((new.id_chat IS NULL))
EXECUTE PROCEDURE "public"."generate_custom_id"();

-- ----------------------------
-- Primary Key structure for table chat
-- ----------------------------
ALTER TABLE "public"."chat" ADD CONSTRAINT "chat_pkey" PRIMARY KEY ("id_chat");

-- ----------------------------
-- Indexes structure for table panen
-- ----------------------------
CREATE INDEX "idx_panen_aggr" ON "public"."panen" USING btree (
  "tanggal" "pg_catalog"."date_ops" ASC NULLS LAST,
  "regional" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST,
  "nama_pt" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST,
  "afdeling" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);
CREATE INDEX "idx_panen_petugas" ON "public"."panen" USING btree (
  "petugas" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Triggers structure for table panen
-- ----------------------------
CREATE TRIGGER "trg_panen_id" BEFORE INSERT ON "public"."panen"
FOR EACH ROW
WHEN ((new.ntr_panen IS NULL))
EXECUTE PROCEDURE "public"."generate_custom_id"();

-- ----------------------------
-- Primary Key structure for table panen
-- ----------------------------
ALTER TABLE "public"."panen" ADD CONSTRAINT "panen_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Primary Key structure for table rekanan
-- ----------------------------
ALTER TABLE "public"."rekanan" ADD CONSTRAINT "rekanan_pkey" PRIMARY KEY ("id_rekanan");

-- ----------------------------
-- Indexes structure for table tbs_terima
-- ----------------------------
CREATE INDEX "idx_tbs_aggr" ON "public"."tbs_terima" USING btree (
  "tanggal" "pg_catalog"."date_ops" ASC NULLS LAST,
  "regional" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST,
  "nama_pt" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST,
  "divisi_afdeling" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);
CREATE INDEX "idx_tbs_terima_petugas" ON "public"."tbs_terima" USING btree (
  "petugas" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);
CREATE INDEX "idx_tbs_terima_rekanan" ON "public"."tbs_terima" USING btree (
  "nama_rekanan" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Triggers structure for table tbs_terima
-- ----------------------------
CREATE TRIGGER "trg_tbs_id" BEFORE INSERT ON "public"."tbs_terima"
FOR EACH ROW
WHEN ((new.ntr_terima IS NULL))
EXECUTE PROCEDURE "public"."generate_custom_id"();

-- ----------------------------
-- Primary Key structure for table tbs_terima
-- ----------------------------
ALTER TABLE "public"."tbs_terima" ADD CONSTRAINT "tbs_terima_pkey" PRIMARY KEY ("id");

-- ----------------------------
-- Indexes structure for table users
-- ----------------------------
CREATE INDEX "idx_users_lookup" ON "public"."users" USING btree (
  "perusahaan" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST,
  "regional" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST,
  "level" COLLATE "pg_catalog"."default" "pg_catalog"."text_ops" ASC NULLS LAST
);

-- ----------------------------
-- Uniques structure for table users
-- ----------------------------
ALTER TABLE "public"."users" ADD CONSTRAINT "users_email_key" UNIQUE ("email");

-- ----------------------------
-- Primary Key structure for table users
-- ----------------------------
ALTER TABLE "public"."users" ADD CONSTRAINT "users_pkey" PRIMARY KEY ("id_user");

-- ----------------------------
-- Foreign Keys structure for table chat
-- ----------------------------
ALTER TABLE "public"."chat" ADD CONSTRAINT "chat_admin_fkey" FOREIGN KEY ("admin") REFERENCES "public"."users" ("id_user") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."chat" ADD CONSTRAINT "chat_pelapor_fkey" FOREIGN KEY ("pelapor") REFERENCES "public"."users" ("id_user") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table panen
-- ----------------------------
ALTER TABLE "public"."panen" ADD CONSTRAINT "panen_petugas_fkey" FOREIGN KEY ("petugas") REFERENCES "public"."users" ("id_user") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- ----------------------------
-- Foreign Keys structure for table tbs_terima
-- ----------------------------
ALTER TABLE "public"."tbs_terima" ADD CONSTRAINT "tbs_terima_nama_rekanan_fkey" FOREIGN KEY ("nama_rekanan") REFERENCES "public"."rekanan" ("id_rekanan") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."tbs_terima" ADD CONSTRAINT "tbs_terima_petugas_fkey" FOREIGN KEY ("petugas") REFERENCES "public"."users" ("id_user") ON DELETE NO ACTION ON UPDATE NO ACTION;
