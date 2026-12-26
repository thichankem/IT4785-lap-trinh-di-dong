package com.example.reply.data.local

import com.example.reply.R
import com.example.reply.data.Account

object LocalAccountsDataProvider {
    val allUserAccounts = listOf(
        Account(1L, "Jeff", "Hansen", "hikingfan@gmail.com", R.drawable.avatar_1),
        Account(2L, "Tracy", "Alvarez", "tracealvie@gmail.com", R.drawable.avatar_2),
        Account(3L, "Allison", "Trabold", "allison@gmail.com", R.drawable.avatar_3),
        Account(4L, "Google", "Express", "express@google.com", R.drawable.avatar_4),
    )

    val defaultAccount = allUserAccounts[0]

    fun getContactAccountById(accountId: Long): Account {
        return allUserAccounts.firstOrNull { it.id == accountId } ?: defaultAccount
    }
}
