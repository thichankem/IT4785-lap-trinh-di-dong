package com.example.sqlbasics

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.Card
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp

class MainActivity : ComponentActivity() {
    private lateinit var dbHelper: EmailDatabaseHelper

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        dbHelper = EmailDatabaseHelper(this)
        setContent {
            MaterialTheme {
                SqlBasicsScreen(dbHelper)
            }
        }
    }

    override fun onDestroy() {
        dbHelper.close()
        super.onDestroy()
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SqlBasicsScreen(dbHelper: EmailDatabaseHelper) {
    // Các câu truy vấn SQL mẫu từ Lab 6.1.2
    val queries = listOf(
        "Tất cả" to "SELECT * FROM email ORDER BY received DESC;",
        "Inbox chưa đọc" to "SELECT * FROM email WHERE folder = 'inbox' AND read = 0;",
        "Chứa 'fool'" to "SELECT * FROM email WHERE subject LIKE '%fool%';",
        "Gắn sao" to "SELECT * FROM email WHERE starred = 1;"
    )
    var selectedIdx by remember { mutableIntStateOf(0) }
    val emails = remember(selectedIdx) {
        dbHelper.queryEmails(queries[selectedIdx].second)
    }

    Scaffold(
        topBar = { TopAppBar(title = { Text("SQL Basics - Email DB") }) }
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
        ) {
            Row(
                modifier = Modifier
                    .horizontalScroll(rememberScrollState())
                    .padding(horizontal = 12.dp, vertical = 4.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                queries.forEachIndexed { index, (label, _) ->
                    FilterChip(
                        selected = selectedIdx == index,
                        onClick = { selectedIdx = index },
                        label = { Text(label) }
                    )
                }
            }
            Text(
                text = queries[selectedIdx].second,
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.primary,
                modifier = Modifier.padding(horizontal = 16.dp, vertical = 6.dp)
            )
            LazyColumn(
                contentPadding = PaddingValues(12.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                items(emails, key = { it.id }) { email ->
                    Card(modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(12.dp)) {
                            Text(email.subject, fontWeight = FontWeight.Bold)
                            Text(
                                text = "${email.sender} • [${email.folder}]",
                                style = MaterialTheme.typography.bodySmall
                            )
                        }
                    }
                }
            }
        }
    }
}
