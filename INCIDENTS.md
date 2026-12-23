## 5. Notes show up empty 

**Report:** After the Latest migration,notes on every lead are empty

**How I found it:** The app reads notes from `content`,so I checked migration 003,which fills that column.

**Cause:** The UPDATE used `WHERE content is NOT NULL`. A new column is NULL in every row,so nothing was copied. the text was still safe in 'body'.

