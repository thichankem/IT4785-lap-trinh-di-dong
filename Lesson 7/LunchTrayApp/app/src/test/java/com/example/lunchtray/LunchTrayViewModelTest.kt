package com.example.lunchtray

import com.example.lunchtray.datasource.DataSource
import com.example.lunchtray.ui.OrderViewModel
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class LunchTrayViewModelTest {
    private val viewModel = OrderViewModel()

    @Test
    fun orderViewModel_selectAllItems_calculatesSubtotalTaxAndTotal() {
        val entree = DataSource.entreeMenuItems[0] // $7.00
        val side = DataSource.sideDishMenuItems[0] // $2.50
        val accompaniment = DataSource.accompanimentMenuItems[1] // $1.00

        viewModel.updateEntree(entree)
        viewModel.updateSideDish(side)
        viewModel.updateAccompaniment(accompaniment)

        val state = viewModel.uiState.value
        assertEquals(10.50, state.itemTotalPrice, 0.001)
        assertEquals(0.84, state.orderTax, 0.001)
        assertEquals(11.34, state.orderTotalPrice, 0.001)
    }

    @Test
    fun orderViewModel_resetOrder_clearsSelections() {
        viewModel.updateEntree(DataSource.entreeMenuItems[0])
        viewModel.resetOrder()
        val state = viewModel.uiState.value
        assertNull(state.entree)
        assertEquals(0.0, state.orderTotalPrice, 0.001)
    }
}
