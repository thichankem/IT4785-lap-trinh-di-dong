package com.example.mycity.ui

import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.AccountBalance
import androidx.compose.material.icons.filled.LocalCafe
import androidx.compose.material.icons.filled.Park
import androidx.compose.material.icons.filled.Restaurant
import androidx.compose.material.icons.filled.ShoppingBag
import androidx.compose.material.icons.filled.Star
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationDrawerItem
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.PermanentDrawerSheet
import androidx.compose.material3.PermanentNavigationDrawer
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.material3.windowsizeclass.WindowWidthSizeClass
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.mycity.R
import com.example.mycity.model.CategoryType
import com.example.mycity.model.Place
import com.example.mycity.ui.utils.MyCityContentType
import com.example.mycity.ui.utils.MyCityNavigationType

private data class CategoryNavItem(
    val category: CategoryType,
    val icon: ImageVector,
    val label: String
)

@Composable
fun MyCityApp(
    windowSize: WindowWidthSizeClass,
    modifier: Modifier = Modifier
) {
    val viewModel: CityViewModel = viewModel()
    val uiState by viewModel.uiState.collectAsState()

    val navigationType: MyCityNavigationType
    val contentType: MyCityContentType

    // Ánh xạ WindowWidthSizeClass sang kiểu điều hướng và bố cục thích ứng
    when (windowSize) {
        WindowWidthSizeClass.Compact -> {
            navigationType = MyCityNavigationType.BOTTOM_NAVIGATION
            contentType = MyCityContentType.LIST_ONLY
        }
        WindowWidthSizeClass.Medium -> {
            navigationType = MyCityNavigationType.NAVIGATION_RAIL
            contentType = MyCityContentType.LIST_ONLY
        }
        WindowWidthSizeClass.Expanded -> {
            navigationType = MyCityNavigationType.PERMANENT_NAVIGATION_DRAWER
            contentType = MyCityContentType.LIST_AND_DETAIL
        }
        else -> {
            navigationType = MyCityNavigationType.BOTTOM_NAVIGATION
            contentType = MyCityContentType.LIST_ONLY
        }
    }

    val navItems = listOf(
        CategoryNavItem(CategoryType.Coffee, Icons.Default.LocalCafe, CategoryType.Coffee.title),
        CategoryNavItem(CategoryType.Restaurants, Icons.Default.Restaurant, CategoryType.Restaurants.title),
        CategoryNavItem(CategoryType.Parks, Icons.Default.Park, CategoryType.Parks.title),
        CategoryNavItem(CategoryType.Family, Icons.Default.AccountBalance, CategoryType.Family.title),
        CategoryNavItem(CategoryType.Shopping, Icons.Default.ShoppingBag, CategoryType.Shopping.title),
    )

    if (navigationType == MyCityNavigationType.PERMANENT_NAVIGATION_DRAWER) {
        PermanentNavigationDrawer(
            drawerContent = {
                PermanentDrawerSheet(modifier = Modifier.width(240.dp)) {
                    Column(
                        modifier = Modifier
                            .fillMaxHeight()
                            .padding(12.dp)
                    ) {
                        Text(
                            text = stringResource(R.string.app_name),
                            style = MaterialTheme.typography.titleLarge,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(16.dp)
                        )
                        navItems.forEach { item ->
                            NavigationDrawerItem(
                                selected = uiState.currentCategory == item.category,
                                onClick = { viewModel.selectCategory(item.category) },
                                icon = { Icon(item.icon, contentDescription = item.label) },
                                label = { Text(item.label) }
                            )
                        }
                    }
                }
            },
            modifier = modifier.testTag(stringResource(R.string.navigation_drawer))
        ) {
            MyCityScaffoldContent(
                navigationType = navigationType,
                contentType = contentType,
                uiState = uiState,
                navItems = navItems,
                onCategorySelected = { viewModel.selectCategory(it) },
                onPlaceSelected = { viewModel.selectPlace(it) },
                onBackPressed = { viewModel.navigateToList() }
            )
        }
    } else {
        MyCityScaffoldContent(
            navigationType = navigationType,
            contentType = contentType,
            uiState = uiState,
            navItems = navItems,
            onCategorySelected = { viewModel.selectCategory(it) },
            onPlaceSelected = { viewModel.selectPlace(it) },
            onBackPressed = { viewModel.navigateToList() },
            modifier = modifier
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun MyCityScaffoldContent(
    navigationType: MyCityNavigationType,
    contentType: MyCityContentType,
    uiState: CityUiState,
    navItems: List<CategoryNavItem>,
    onCategorySelected: (CategoryType) -> Unit,
    onPlaceSelected: (Place) -> Unit,
    onBackPressed: () -> Unit,
    modifier: Modifier = Modifier
) {
    val isDetailScreen = contentType == MyCityContentType.LIST_ONLY && !uiState.isShowingListPage

    Scaffold(
        modifier = modifier,
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = if (isDetailScreen) {
                            uiState.currentPlace.name
                        } else {
                            "${stringResource(R.string.app_name)} • ${uiState.currentCategory.title}"
                        },
                        fontWeight = FontWeight.Bold,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                },
                navigationIcon = {
                    if (isDetailScreen) {
                        IconButton(onClick = onBackPressed) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                                contentDescription = stringResource(R.string.back_button)
                            )
                        }
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.primaryContainer,
                    titleContentColor = MaterialTheme.colorScheme.onPrimaryContainer
                )
            )
        },
        bottomBar = {
            AnimatedVisibility(visible = navigationType == MyCityNavigationType.BOTTOM_NAVIGATION && uiState.isShowingListPage) {
                NavigationBar(modifier = Modifier.testTag(stringResource(R.string.navigation_bottom))) {
                    navItems.forEach { item ->
                        NavigationBarItem(
                            selected = uiState.currentCategory == item.category,
                            onClick = { onCategorySelected(item.category) },
                            icon = { Icon(item.icon, contentDescription = item.label) },
                            label = {
                                Text(
                                    text = item.label,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                        )
                    }
                }
            }
        }
    ) { innerPadding ->
        Row(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
        ) {
            AnimatedVisibility(visible = navigationType == MyCityNavigationType.NAVIGATION_RAIL) {
                NavigationRail(modifier = Modifier.testTag(stringResource(R.string.navigation_rail))) {
                    navItems.forEach { item ->
                        NavigationRailItem(
                            selected = uiState.currentCategory == item.category,
                            onClick = { onCategorySelected(item.category) },
                            icon = { Icon(item.icon, contentDescription = item.label) }
                        )
                    }
                }
            }

            if (contentType == MyCityContentType.LIST_AND_DETAIL) {
                Row(modifier = Modifier.fillMaxSize()) {
                    PlaceList(
                        places = uiState.currentCategoryPlaces,
                        selectedPlaceId = uiState.currentPlace.id,
                        onPlaceClick = onPlaceSelected,
                        modifier = Modifier.weight(1f)
                    )
                    PlaceDetail(
                        place = uiState.currentPlace,
                        onBackPressed = onBackPressed,
                        enableBackHandler = false,
                        modifier = Modifier.weight(1.2f)
                    )
                }
            } else {
                if (uiState.isShowingListPage) {
                    PlaceList(
                        places = uiState.currentCategoryPlaces,
                        selectedPlaceId = uiState.currentPlace.id,
                        onPlaceClick = onPlaceSelected,
                        modifier = Modifier.fillMaxSize()
                    )
                } else {
                    PlaceDetail(
                        place = uiState.currentPlace,
                        onBackPressed = onBackPressed,
                        enableBackHandler = true,
                        modifier = Modifier.fillMaxSize()
                    )
                }
            }
        }
    }
}

@Composable
private fun PlaceList(
    places: List<Place>,
    selectedPlaceId: Int,
    onPlaceClick: (Place) -> Unit,
    modifier: Modifier = Modifier
) {
    LazyColumn(
        modifier = modifier,
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        items(places, key = { it.id }) { place ->
            val isSelected = place.id == selectedPlaceId
            Card(
                onClick = { onPlaceClick(place) },
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(
                    containerColor = if (isSelected) {
                        MaterialTheme.colorScheme.primaryContainer
                    } else {
                        MaterialTheme.colorScheme.secondaryContainer
                    }
                ),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Image(
                        painter = painterResource(place.imageRes),
                        contentDescription = place.name,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .size(72.dp)
                            .clip(RoundedCornerShape(12.dp))
                    )
                    Spacer(modifier = Modifier.width(12.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = place.name,
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = place.shortDescription,
                            style = MaterialTheme.typography.bodySmall,
                            maxLines = 2,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier.padding(top = 4.dp)
                        )
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.padding(top = 6.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Default.Star,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.size(16.dp)
                            )
                            Spacer(modifier = Modifier.width(4.dp))
                            Text(
                                text = "${place.rating} • ${place.address}",
                                style = MaterialTheme.typography.labelSmall,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun PlaceDetail(
    place: Place,
    onBackPressed: () -> Unit,
    enableBackHandler: Boolean,
    modifier: Modifier = Modifier
) {
    if (enableBackHandler) {
        BackHandler {
            onBackPressed()
        }
    }
    Column(
        modifier = modifier
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Image(
            painter = painterResource(place.imageRes),
            contentDescription = place.name,
            contentScale = ContentScale.Crop,
            modifier = Modifier
                .fillMaxWidth()
                .height(200.dp)
                .clip(RoundedCornerShape(16.dp))
        )
        Text(
            text = place.name,
            style = MaterialTheme.typography.headlineMedium,
            fontWeight = FontWeight.Bold
        )
        Text(
            text = "${place.category.title} • ★ ${place.rating}",
            style = MaterialTheme.typography.labelLarge,
            color = MaterialTheme.colorScheme.primary
        )
        Text(
            text = place.shortDescription,
            style = MaterialTheme.typography.bodyLarge
        )
        HorizontalDivider()
        DetailInfoRow(label = stringResource(R.string.address_label), value = place.address)
        DetailInfoRow(label = stringResource(R.string.opening_hours_label), value = place.openingHours)
        DetailInfoRow(label = stringResource(R.string.highlights_label), value = place.highlights)
    }
}

@Composable
private fun DetailInfoRow(label: String, value: String) {
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelMedium,
            color = MaterialTheme.colorScheme.secondary
        )
        Text(
            text = value,
            style = MaterialTheme.typography.bodyMedium
        )
    }
}
