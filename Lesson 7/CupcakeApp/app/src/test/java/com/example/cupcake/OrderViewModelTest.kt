package com.example.cupcake

import com.example.cupcake.ui.OrderViewModel
import org.junit.Assert.assertEquals
import org.junit.Test

class OrderViewModelTest {
    private val viewModel = OrderViewModel()

    @Test
    fun orderViewModel_setQuantity_updatesQuantityAndPrice() {
        viewModel.setQuantity(6)
        val state = viewModel.uiState.value
        assertEquals(6, state.quantity)
        assertEquals("$12.00", state.price)
    }

    @Test
    fun orderViewModel_sameDayPickup_addsSurcharge() {
        viewModel.setQuantity(1)
        val sameDay = viewModel.uiState.value.pickupOptions[0]
        viewModel.setDate(sameDay)
        assertEquals("$5.00", viewModel.uiState.value.price)
    }

    @Test
    fun orderViewModel_resetOrder_clearsState() {
        viewModel.setQuantity(12)
        viewModel.setFlavor("Chocolate")
        viewModel.resetOrder()
        val state = viewModel.uiState.value
        assertEquals(0, state.quantity)
        assertEquals("", state.flavor)
        assertEquals("", state.price)
    }
}
