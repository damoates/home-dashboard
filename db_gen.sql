-- Create dashboard role first

CREATE ROLE :user WITH
  LOGIN
  NOSUPERUSER
  INHERIT
  NOCREATEDB
  NOCREATEROLE
  NOREPLICATION
  NOBYPASSRLS
  PASSWORD :password;


-- Database: dashboard

-- DROP DATABASE IF EXISTS dashboard;

CREATE DATABASE dashboard
    WITH
    OWNER = :user
    ENCODING = 'UTF8'
    LC_COLLATE = 'en_US.utf8'
    LC_CTYPE = 'en_US.utf8'
    LOCALE_PROVIDER = 'libc'
    TABLESPACE = pg_default
    CONNECTION LIMIT = -1
    IS_TEMPLATE = False;


-- Table: public.admins

-- DROP TABLE IF EXISTS public.admins;

CREATE TABLE IF NOT EXISTS public.admins
(
    id integer NOT NULL GENERATED ALWAYS AS IDENTITY ( INCREMENT 1 START 1 MINVALUE 1 MAXVALUE 2147483647 CACHE 1 ),
    username character varying(30) COLLATE pg_catalog."default" NOT NULL,
    pwhash character varying(200) COLLATE pg_catalog."default" NOT NULL,
    CONSTRAINT admins_pkey PRIMARY KEY (id)
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.admins
    OWNER to :user;

-- Table: public.categories

-- DROP TABLE IF EXISTS public.categories;

CREATE TABLE IF NOT EXISTS public.categories
(
    id integer NOT NULL GENERATED ALWAYS AS IDENTITY ( INCREMENT 1 START 1 MINVALUE 1 MAXVALUE 2147483647 CACHE 1 ),
    name character varying(30) COLLATE pg_catalog."default" NOT NULL,
    CONSTRAINT categories_pkey PRIMARY KEY (id)
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.categories
    OWNER to :user;


-- Table: public.news

-- DROP TABLE IF EXISTS public.news;

CREATE TABLE IF NOT EXISTS public.news
(
    id character varying(32) COLLATE pg_catalog."default" NOT NULL,
    site character varying(50) COLLATE pg_catalog."default" NOT NULL,
    title character varying(250) COLLATE pg_catalog."default",
    summary text COLLATE pg_catalog."default",
    link character varying(250) COLLATE pg_catalog."default",
    updated timestamp with time zone NOT NULL,
    CONSTRAINT news_pkey PRIMARY KEY (id)
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.news
    OWNER to :user;


-- Table: public.sites

-- DROP TABLE IF EXISTS public.sites;

CREATE TABLE IF NOT EXISTS public.sites
(
    id integer NOT NULL GENERATED ALWAYS AS IDENTITY ( INCREMENT 1 START 1 MINVALUE 1 MAXVALUE 2147483647 CACHE 1 ),
    name character varying(50) COLLATE pg_catalog."default" NOT NULL,
    category integer,
    url character varying(250) COLLATE pg_catalog."default" NOT NULL,
    feedurl character varying(250) COLLATE pg_catalog."default",
    icon bytea,
    icontype character varying(50) COLLATE pg_catalog."default",
    CONSTRAINT sites_pkey PRIMARY KEY (id),
    CONSTRAINT category FOREIGN KEY (category)
        REFERENCES public.categories (id) MATCH SIMPLE
        ON UPDATE NO ACTION
        ON DELETE NO ACTION
        NOT VALID
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.sites
    OWNER to :user;
-- Index: fki_category

-- DROP INDEX IF EXISTS public.fki_category;

CREATE INDEX IF NOT EXISTS fki_category
    ON public.sites USING btree
    (category ASC NULLS LAST)
    WITH (fillfactor=100, deduplicate_items=True)
    TABLESPACE pg_default;