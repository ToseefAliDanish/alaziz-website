CREATE TABLE IF NOT EXISTS admins(id SERIAL PRIMARY KEY,email TEXT UNIQUE NOT NULL,password_hash TEXT NOT NULL,created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS categories(id SERIAL PRIMARY KEY,slug TEXT UNIQUE NOT NULL,name TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS tags(id SERIAL PRIMARY KEY,slug TEXT UNIQUE NOT NULL,name TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS posts(id SERIAL PRIMARY KEY,slug TEXT UNIQUE NOT NULL,title TEXT NOT NULL,excerpt TEXT DEFAULT '',content_html TEXT DEFAULT '',cover_url TEXT DEFAULT '',
 category_id INT REFERENCES categories(id) ON DELETE SET NULL,seo_title TEXT DEFAULT '',seo_description TEXT DEFAULT '',
 status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN('draft','published','scheduled')),scheduled_at TIMESTAMPTZ,published_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ DEFAULT now(),updated_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS post_tags(post_id INT REFERENCES posts(id) ON DELETE CASCADE,tag_id INT REFERENCES tags(id) ON DELETE CASCADE,PRIMARY KEY(post_id,tag_id));
CREATE TABLE IF NOT EXISTS case_studies(id SERIAL PRIMARY KEY,slug TEXT UNIQUE NOT NULL,title TEXT NOT NULL,industry TEXT,challenge TEXT,solution TEXT,stack TEXT[] DEFAULT '{}',result TEXT,metrics JSONB DEFAULT '[]',timeline TEXT,
 status TEXT NOT NULL DEFAULT 'published' CHECK(status IN('draft','published')),cover_url TEXT DEFAULT '',sort INT DEFAULT 0,created_at TIMESTAMPTZ DEFAULT now(),updated_at TIMESTAMPTZ DEFAULT now());
CREATE INDEX IF NOT EXISTS posts_status_idx ON posts(status,published_at DESC);
