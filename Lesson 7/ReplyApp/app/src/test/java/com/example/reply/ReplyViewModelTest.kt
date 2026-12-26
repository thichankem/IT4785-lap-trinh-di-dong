package com.example.reply

import com.example.reply.data.MailboxType
import com.example.reply.data.local.LocalEmailsDataProvider
import com.example.reply.ui.ReplyViewModel
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class ReplyViewModelTest {
    private val viewModel = ReplyViewModel()

    @Test
    fun replyViewModel_initialState_isInboxAndShowingHomepage() {
        val state = viewModel.uiState.value
        assertEquals(MailboxType.Inbox, state.currentMailbox)
        assertTrue(state.isShowingHomepage)
    }

    @Test
    fun replyViewModel_selectEmail_updatesSelectedEmailAndHidesHomepage() {
        val targetEmail = LocalEmailsDataProvider.allEmails[1]
        viewModel.updateDetailsScreenStates(targetEmail)
        val state = viewModel.uiState.value
        assertEquals(targetEmail, state.currentSelectedEmail)
        assertFalse(state.isShowingHomepage)
    }

    @Test
    fun replyViewModel_switchMailbox_updatesCurrentMailbox() {
        viewModel.updateCurrentMailbox(MailboxType.Sent)
        assertEquals(MailboxType.Sent, viewModel.uiState.value.currentMailbox)
    }
}
