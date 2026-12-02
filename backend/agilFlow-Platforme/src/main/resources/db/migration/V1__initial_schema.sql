
CREATE TABLE organization (
    id uuid PRIMARY KEY,
    name varchar(150) NOT NULL,
    description varchar(500),
    email varchar(150) UNIQUE,
    phone varchar(10),
    address varchar(255),
    created_at timestamp NOT NULL,
    updated_at timestamp NOT NULL,
    deleted boolean NOT NULL DEFAULT false,
    deleted_at timestamp
);

CREATE TABLE users (
    user_id varchar(255) PRIMARY KEY,
    firstname varchar(255),
    lastname varchar(255),
    email varchar(255),
    password varchar(255),
    organization_id uuid REFERENCES organization(id) ON DELETE CASCADE,
    deleted boolean NOT NULL DEFAULT false,
    deleted_at timestamp
);

CREATE TABLE role (
    role_id varchar(255) PRIMARY KEY,
    role varchar(255)
);

CREATE TABLE user_tables (
    user_id varchar(255) NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    role_id varchar(255) NOT NULL REFERENCES role(role_id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, role_id)
);

CREATE TABLE project (
    id uuid PRIMARY KEY,
    name varchar(150) NOT NULL,
    description varchar(1000),
    start_date date NOT NULL,
    end_date date,
    status varchar(30) NOT NULL,
    created_at timestamp NOT NULL,
    updated_at timestamp NOT NULL,
    organization_id uuid NOT NULL REFERENCES organization(id) ON DELETE CASCADE,
    product_owner_id varchar(255) REFERENCES users(user_id) ON DELETE SET NULL,
    archived boolean,
    deleted boolean NOT NULL DEFAULT false,
    deleted_at timestamp
);

CREATE TABLE team (
    id uuid PRIMARY KEY,
    name varchar(150) NOT NULL,
    description varchar(500),
    created_at timestamp NOT NULL,
    updated_at timestamp NOT NULL,
    organization_id uuid NOT NULL REFERENCES organization(id) ON DELETE CASCADE
);

CREATE TABLE project_teams (
    project_id uuid NOT NULL REFERENCES project(id) ON DELETE CASCADE,
    team_id uuid NOT NULL REFERENCES team(id) ON DELETE CASCADE,
    PRIMARY KEY (project_id, team_id)
);

CREATE TABLE project_member (
    id uuid PRIMARY KEY,
    user_id varchar(255) NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    project_id uuid NOT NULL REFERENCES project(id) ON DELETE CASCADE,
    role_id varchar(255) NOT NULL REFERENCES role(role_id) ON DELETE CASCADE,
    joined_at timestamp NOT NULL
);

CREATE TABLE team_member (
    id uuid PRIMARY KEY,
    user_id varchar(255) NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    team_id uuid NOT NULL REFERENCES team(id) ON DELETE CASCADE,
    responsibility varchar(100),
    joined_at timestamp NOT NULL
);

CREATE TABLE product_backlog_item (
    id uuid PRIMARY KEY,
    title varchar(200) NOT NULL,
    description varchar(2000),
    type varchar(255) NOT NULL,
    status varchar(255) NOT NULL,
    priority integer,
    story_points integer,
    project_id uuid NOT NULL REFERENCES project(id) ON DELETE CASCADE,
    created_by_id varchar(255) REFERENCES users(user_id) ON DELETE SET NULL,
    created_at timestamp NOT NULL,
    updated_at timestamp NOT NULL
);

CREATE TABLE sprint (
    id uuid PRIMARY KEY,
    name varchar(150) NOT NULL,
    goal varchar(1000),
    start_date date NOT NULL,
    end_date date NOT NULL,
    status varchar(30) NOT NULL,
    project_id uuid NOT NULL REFERENCES project(id) ON DELETE CASCADE,
    team_id uuid REFERENCES team(id) ON DELETE SET NULL,
    created_at timestamp NOT NULL,
    updated_at timestamp NOT NULL
);

CREATE TABLE sprint_backlog_item (
    id uuid PRIMARY KEY,
    sprint_id uuid NOT NULL REFERENCES sprint(id) ON DELETE CASCADE,
    backlog_item_id uuid NOT NULL REFERENCES product_backlog_item(id) ON DELETE CASCADE,
    planned_story_points integer NOT NULL,
    notes varchar(1000)
);

CREATE TABLE task (
    id uuid PRIMARY KEY,
    title varchar(200) NOT NULL,
    description varchar(2000),
    status varchar(30) NOT NULL,
    priority varchar(20) NOT NULL,
    due_date date,
    sprint_backlog_item_id uuid NOT NULL REFERENCES sprint_backlog_item(id) ON DELETE CASCADE,
    assigned_to_id varchar(255) REFERENCES users(user_id) ON DELETE SET NULL,
    created_by_id varchar(255) REFERENCES users(user_id) ON DELETE SET NULL,
    created_at timestamp NOT NULL,
    updated_at timestamp NOT NULL
);

CREATE TABLE acceptance_criterion (
    id uuid PRIMARY KEY,
    description varchar(1000) NOT NULL,
    completed boolean NOT NULL,
    backlog_item_id uuid NOT NULL REFERENCES product_backlog_item(id) ON DELETE CASCADE
);

CREATE TABLE comment (
    id uuid PRIMARY KEY,
    content varchar(2000) NOT NULL,
    task_id uuid NOT NULL REFERENCES task(id) ON DELETE CASCADE,
    author_id varchar(255) NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    created_at timestamp NOT NULL
);

CREATE TABLE task_history (
    id uuid PRIMARY KEY,
    action varchar(100) NOT NULL,
    old_value varchar(500),
    new_value varchar(500),
    description varchar(1000),
    task_id uuid NOT NULL REFERENCES task(id) ON DELETE CASCADE,
    performed_by_id varchar(255) NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    created_at timestamp NOT NULL
);

CREATE TABLE activity_history (
    id uuid PRIMARY KEY,
    action varchar(100) NOT NULL,
    entity_type varchar(100) NOT NULL,
    entity_id varchar(100),
    description varchar(1000),
    performed_by_id varchar(255) NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    created_at timestamp NOT NULL
);

CREATE TABLE notification (
    id uuid PRIMARY KEY,
    title varchar(200) NOT NULL,
    message varchar(1000) NOT NULL,
    type varchar(30) NOT NULL,
    read boolean NOT NULL,
    recipient_id varchar(255) NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    created_at timestamp NOT NULL
);

-- Partial unique indexes to allow re-creation after soft delete
CREATE UNIQUE INDEX ux_organization_email_active ON organization(email) WHERE deleted = false;
CREATE UNIQUE INDEX ux_users_email_active ON users(email) WHERE deleted = false;