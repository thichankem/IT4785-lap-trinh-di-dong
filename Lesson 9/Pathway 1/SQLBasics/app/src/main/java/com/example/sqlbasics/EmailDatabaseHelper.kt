package com.example.sqlbasics

import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper

data class EmailItem(
    val id: Int,
    val subject: String,
    val sender: String,
    val folder: String,
    val starred: Boolean,
    val read: Boolean,
    val received: Long
)

// Helper khởi tạo SQLite database 'Email' cho Lab 6.1.2
class EmailDatabaseHelper(context: Context) :
    SQLiteOpenHelper(context, "Email", null, 1) {

    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL(
            """
            CREATE TABLE email (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                subject TEXT NOT NULL,
                sender TEXT NOT NULL,
                folder TEXT NOT NULL,
                starred INTEGER NOT NULL,
                read INTEGER NOT NULL,
                received INTEGER NOT NULL
            )
            """.trimIndent()
        )
        // Thêm dữ liệu mẫu để thực hành truy vấn SQL
        val seed = listOf(
            "('Meeting tomorrow', 'helena@example.com', 'inbox', 1, 0, 1700000100)",
            "('April fool joke', 'hermia@example.com', 'inbox', 0, 0, 1700000200)",
            "('Do not be a fool', 'hyppolytus@example.com', 'important', 1, 1, 1700000300)",
            "('Win a free prize!', 'spam@example.com', 'spam', 0, 0, 1700000400)",
            "('Project update', 'helena@example.com', 'inbox', 0, 1, 1700000500)"
        )
        seed.forEach { values ->
            db.execSQL(
                "INSERT INTO email (subject, sender, folder, starred, read, received) VALUES $values"
            )
        }
    }

    override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) {
        db.execSQL("DROP TABLE IF EXISTS email")
        onCreate(db)
    }

    // Thực thi câu SELECT và ánh xạ ra danh sách EmailItem
    fun queryEmails(sql: String): List<EmailItem> {
        val list = mutableListOf<EmailItem>()
        readableDatabase.rawQuery(sql, null).use { c ->
            while (c.moveToNext()) {
                list.add(
                    EmailItem(
                        id = c.getInt(0),
                        subject = c.getString(1),
                        sender = c.getString(2),
                        folder = c.getString(3),
                        starred = c.getInt(4) == 1,
                        read = c.getInt(5) == 1,
                        received = c.getLong(6)
                    )
                )
            }
        }
        return list
    }
}
