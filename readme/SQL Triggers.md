```
DELIMITER //

CREATE TRIGGER update_forum_posts_count
AFTER INSERT ON messages
FOR EACH ROW
BEGIN
    UPDATE forums
    SET posts_count = (
        SELECT COUNT(*) 
        FROM messages 
        WHERE forum_id = NEW.forum_id AND status != 'deleted'
    )
    WHERE id = NEW.forum_id;
END;

//

CREATE TRIGGER update_forum_posts_count_on_update
AFTER UPDATE ON messages
FOR EACH ROW
BEGIN
    UPDATE forums
    SET posts_count = (
        SELECT COUNT(*) 
        FROM messages 
        WHERE forum_id = NEW.forum_id AND status != 'deleted'
    )
    WHERE id = NEW.forum_id;
END;

//

CREATE TRIGGER update_forum_posts_count_on_delete
AFTER DELETE ON messages
FOR EACH ROW
BEGIN
    UPDATE forums
    SET posts_count = (
        SELECT COUNT(*) 
        FROM messages 
        WHERE forum_id = OLD.forum_id AND status != 'deleted'
    )
    WHERE id = OLD.forum_id;
END;

//

DELIMITER ;

```