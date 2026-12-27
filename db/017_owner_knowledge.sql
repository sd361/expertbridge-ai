-- Reserved owner memory stays in the existing revision history, never the public feed.
alter table eb_private.topic_editions add constraint topic_owner_memory_private
 check (topic <> 'owner-knowledge-v1' or state = 'draft');
