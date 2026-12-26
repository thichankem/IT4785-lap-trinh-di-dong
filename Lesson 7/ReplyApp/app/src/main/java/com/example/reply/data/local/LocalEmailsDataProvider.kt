package com.example.reply.data.local

import com.example.reply.data.Email
import com.example.reply.data.MailboxType

object LocalEmailsDataProvider {
    val allEmails = listOf(
        Email(
            id = 0L,
            sender = LocalAccountsDataProvider.getContactAccountById(1L),
            recipients = listOf(LocalAccountsDataProvider.defaultAccount),
            subject = "Package shipped!",
            body = "Cucumber Mask Facial has shipped.\n\nKeep an eye out for a package to arrive between this Thursday and next Tuesday.",
            mailbox = MailboxType.Inbox,
            createdAt = "20 mins ago"
        ),
        Email(
            id = 1L,
            sender = LocalAccountsDataProvider.getContactAccountById(2L),
            recipients = listOf(LocalAccountsDataProvider.defaultAccount),
            subject = "Brunch this weekend?",
            body = "I'll be in town this weekend and would love to catch up over brunch!",
            mailbox = MailboxType.Inbox,
            createdAt = "40 mins ago"
        ),
        Email(
            id = 2L,
            sender = LocalAccountsDataProvider.getContactAccountById(3L),
            recipients = listOf(LocalAccountsDataProvider.defaultAccount),
            subject = "Bonjour from Paris",
            body = "Here are some great shots from my trip around Paris. Hope you are doing well!",
            mailbox = MailboxType.Inbox,
            createdAt = "2 hours ago"
        ),
        Email(
            id = 3L,
            sender = LocalAccountsDataProvider.getContactAccountById(4L),
            recipients = listOf(LocalAccountsDataProvider.defaultAccount),
            subject = "High school reunion?",
            body = "Hi friends, I was at the grocery store on Sunday night and ran into Genie Williams!",
            mailbox = MailboxType.Inbox,
            createdAt = "5 hours ago"
        ),
        Email(
            id = 4L,
            sender = LocalAccountsDataProvider.defaultAccount,
            recipients = listOf(LocalAccountsDataProvider.getContactAccountById(2L)),
            subject = "Weekend hiking plan",
            body = "Let's meet at the trailhead at 7:00 AM on Saturday.",
            mailbox = MailboxType.Sent,
            createdAt = "Yesterday"
        ),
        Email(
            id = 5L,
            sender = LocalAccountsDataProvider.defaultAccount,
            recipients = listOf(LocalAccountsDataProvider.getContactAccountById(3L)),
            subject = "Project proposal draft",
            body = "Drafting the adaptive layout proposal for the upcoming mobile app release.",
            mailbox = MailboxType.Drafts,
            createdAt = "2 days ago"
        ),
        Email(
            id = 6L,
            sender = LocalAccountsDataProvider.getContactAccountById(4L),
            recipients = listOf(LocalAccountsDataProvider.defaultAccount),
            subject = "Win a free cruise!",
            body = "Click here to claim your exclusive limited-time offer!",
            mailbox = MailboxType.Spam,
            createdAt = "3 days ago"
        )
    )

    val defaultEmail = allEmails[0]
}
