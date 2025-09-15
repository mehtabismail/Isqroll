import i18next from 'i18next';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import {Filters, SortBy} from '.';
import {
  CustomBottomSheet,
  CustomButton,
  CustomCheckBox,
  CustomDatePicker,
  CustomFastImage,
  CustomFixedPriceCard,
  CustomHeader,
  CustomInput,
  CustomLoading,
  CustomPageLoading,
  CustomRadioButton,
  TextBold,
  TextMedium,
  TextRegular,
  TextSemiBold,
} from '../../components';
import {useMultipleApiCall, useTheme} from '../../hooks';
import {
  SortByFixedPrice,
  itemTypeData,
  newUsedItem,
  shippingData,
} from '../../utils/dummyData';

import dayjs from 'dayjs';
import {useDispatch, useSelector} from 'react-redux';
import {
  useLazyGetListDataQuery,
  useLazyGetListingFiltersQuery,
} from '../../services/modules/Listings/getList';
import {selectedProduct} from '../../store/productDetail/ProductDetailSlice';
import {fixBottomTab} from '../../store/stack/StackSlice';
import {
  getPlaceHolderProduct,
  getStaticImage,
  getURLPhoto,
  showUserAlert,
  toastSuccessMessage,
} from '../../utils/helpers';
import {
  useAddFavouriteListingMutation,
  useRemoveFavouriteListingMutation,
} from '../../services/modules/home/favouriteListing';
import FastImage from 'react-native-fast-image';
import moment from 'moment';
import {API_URL, envType} from '../../config';
import StarRating from 'react-native-star-rating';
import {RootState} from '../../store/store';
import {
  setSearchCatagories,
  setSearchFilter,
  setSearchSubCatagory,
} from '../../store/home/ListingSlice';
import {useDebouncedEffect} from '../../hooks/useDebounced';
import {
  setlistData,
  setlistDataIbuy,
  setSelectedProductData,
} from '../../store/Listings';
import {sHight} from '../../utils/ScreenDimentions';
import {SvgUri} from 'react-native-svg';
import {useIsFocused} from '@react-navigation/native';
import {FlashList} from '@shopify/flash-list';

type Props = {navigation: any};

const IBuyContainer = ({navigation, route}: any) => {
  const {Colors, Fonts, Gutters, Images, Layout} = useTheme();
  const scrollViewRef = useRef();
  const selectedCountry = useSelector(
    (state: RootState) => state.homeListing?.selectedCountry,
  );
  const searchCatagories = useSelector(
    (state: RootState) => state.homeListing?.searchCatagories,
  );
  const searchSubCategory = useSelector(
    (state: RootState) => state.homeListing?.searchSubCategory,
  );
  const searchFilter = useSelector(
    (state: RootState) => state.homeListing?.searchFilter,
  );

  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState('');
  const [sortByCatagory, setsortByCatagory] = useState(0);

  const [filterSearch, setFilterSearch] = useState(0);
  const [filterSearchParam, setFilterSearchParam] = useState('');

  const [sortBy, setSortBy] = useState(false);

  const [newAndUsedItem, setNewAndUsedItem] = useState(0);
  const [newusedItemParam, setnewUsedItemParam] = useState('');

  const [shippingItem, setShippingItem] = useState(null);
  const [freeShippingParam, setFreeShippingParam] = useState('');
  const [pickupAvailableParam, setPickupAvailableParam] = useState('');

  const [selectedFromDate, setSelectedFromDate] = useState('');
  const [selectedFromDateParam, setSelectedFromDateParam] = useState('');

  const [selectedToDate, setSelectedToDate] = useState('');
  const [selectedToDateParam, setSelectedToDateParam] = useState('');

  const [selectedArea, setselectedArea] = useState({
    region: '',
    district: '',
    subrub: '',
  });
  const [selectedAreaParam, setSelectedAreaParam] = useState('');

  const [priceValue, setPriceValue] = useState({
    fromPrice: null,
    toPrice: null,
  });
  const [fromPriceValueParam, setFromPriceValueParam] = useState('');
  const [toPriceValueParam, setToPriceValueParam] = useState('');

  const [ShowBottomSheet, setShowBottomSheet] = useState(false);

  const [categoryFilterParam, setCategoryFilterParam] = useState('');
  const [subCategoryFilterParam, setSubCategoryFilterParam] = useState('');
  const loadMoreInProcess = useRef(false);
  const showFilter = key => {
    let v = listFilters?.some(item => item.key === key);
    return v;
  };

  const [range, setRange] = useState([0, 100]);
  // const [search, setSearch] = useState<any>(
  //   route?.params?.search ? route?.params?.search : '',
  // );

  const [searchFilterParam, setSearchFilterParam] = useState('');
  const [searchText, setSearchText] = useState(
    route?.params?.search ? route?.params?.search : '',
  );

  const dispatch = useDispatch();

  const [getListDataIbuy] = useLazyGetListDataQuery();

  const [getListFilters] = useLazyGetListingFiltersQuery();

  const [removeFavouriteListing, {isLoading: isLoadingRemoveFav}] =
    useRemoveFavouriteListingMutation();
  const [addFavoriteListing, {isLoading: isLoadingAddFav}] =
    useAddFavouriteListingMutation();

  const [
    onEndReachedCalledDuringMomentum,
    setOnEndReachedCalledDuringMomentum,
  ] = useState(false);
  const [isLoadingBottom, setIsLoadingBottom] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const listData = useSelector((state: any) => state?.list?.listData);

  const guest = useSelector((state: RootState) => state.auth?.guest);
  const token = useSelector((state: RootState) => state.auth?.token);
  const listDataExtra = useSelector((state: any) => state?.list?.listDataExtra);
  const listFilters = useSelector((state: any) => state?.list?.listFilters);

  // console.log('>>>listData  ', listData?.items?.length);
  // console.log('>>>listDataExtra  ', listDataExtra?.items?.length);

  // const [list, setList] = useState();

  const getData = async ({skip = 0, clear = false, limit = 30}) => {
    // ${
    //   searchFilterParam && searchFilterParam
    // } // conflict in title from typing search
    let search = `${filterSearchParam && filterSearchParam}${
      categoryFilterParam && categoryFilterParam
    }${subCategoryFilterParam && subCategoryFilterParam}${
      newusedItemParam && newusedItemParam
    }${selectedAreaParam && selectedAreaParam}${
      fromPriceValueParam && fromPriceValueParam
    }${toPriceValueParam && toPriceValueParam}${
      selectedFromDateParam && selectedFromDateParam
    }${selectedToDateParam && selectedToDateParam}${
      freeShippingParam && freeShippingParam
    }${pickupAvailableParam && pickupAvailableParam}${
      searchCatagories ? `&category=${searchCatagories}` : ''
    }${searchSubCategory ? `&sub_category=${searchSubCategory}` : ''}${
      searchText ? `&title=${searchText}` : ''
    }${selectedCountry && `&country=${selectedCountry}`}`;

    search = clear
      ? `${selectedCountry && `&country=${selectedCountry}`}`
      : search;

    let param = {
      filters: true,
      pageName: 'ibuy',
      searchFilters: search,
      skip: skip ? skip : 0,
      limit: limit,
    };
    await getListDataIbuy(param).finally(() => {
      loadMoreInProcess.current = false;
      setRefreshing(false);
      setIsLoading(false);
      setIsLoadingBottom(false);
      if (
        listData?.pagination?.skip + listData?.pagination?.limit >=
        listData?.pagination?.total
      ) {
        setIsLoadingBottom(false);
      }
    });
  };

  // useEffect(() => {
  //   setList(listData?.items);
  // }, [listData?.items]);

  useEffect(() => {
    getListFilters('');
  }, []);

  // useEffect(() => {
  //   if (isLoadingBottom) {
  //     scrollViewRef.current?.scrollToEnd({animated: true});
  //   }
  // }, [isLoadingBottom]);

  const calculateSkip = (index, total, limit = 30) => {
    if (index < 0 || total <= 0) {
      return 0; // No valid skip if index or total is invalid
    }

    // If the index is within the total, we calculate the skip
    if (index < total) {
      const fullPagesBeforeIndex = Math.floor(index / limit) * limit;

      // Ensure skip does not exceed the maximum possible value
      const maxSkip = Math.max(0, total - limit);

      return Math.min(fullPagesBeforeIndex, maxSkip);
    }

    // If index exceeds total, just return the last valid skip
    return Math.max(0, total - limit);
  };
  const isCloseToBottom = ({layoutMeasurement, contentOffset, contentSize}) => {
    const paddingToBottom = sHight(60);
    // console.log('>>>00 ', layoutMeasurement.height + contentOffset.y);
    // console.log('>>>11 ', contentSize.height - paddingToBottom);

    return (
      layoutMeasurement.height + contentOffset.y >=
      contentSize.height - paddingToBottom
    );
  };
  const itemType = () => {
    return (
      <View
        style={[
          Layout.fill,
          Gutters.littlePadding,
          Layout.column,
          Layout.justifyContentBetween,
        ]}>
        <View>
          <View
            style={[
              i18next.language === 'en' ? Layout.row : Layout.rowReverse,
              Layout.alignItemsCenter,
              Layout.justifyContentBetween,
            ]}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={closeBottomSheet}
              style={[Layout.row, Layout.alignItemsCenter]}>
              <Images.svg.cross.default
                stroke={'black'}
                width={20}
                height={20}
              />
              <TextSemiBold
                text={t('common:item_type')}
                textStyle={[
                  Fonts.poppinSemiBold24,
                  Gutters.littleTMargin,
                  Gutters.tinyLMargin,
                  {color: Colors.black_232C28},
                ]}
              />
            </TouchableOpacity>
            {/* <TextSemiBold
              text={`2,582 ${t('common:results')}`}
              textStyle={[
                Fonts.poppinSemiBold14,
                {textTransform: 'none', color: Colors.black_232C28},
              ]}
            /> */}
          </View>
          <View style={[Layout.fill, Gutters.smallTMargin]}>
            {itemTypeData?.map((item, index) => {
              const {title, id} = item;
              return (
                <View
                  style={[
                    i18next.language === 'en' ? Layout.row : Layout.rowReverse,
                    Layout.alignItemsCenter,
                    Layout.justifyContentBetween,
                    Gutters.tinyVPadding,
                    Gutters.littleHPadding,
                    {
                      borderTopWidth: 1,
                      borderColor: Colors.gray_C9C9C9,
                    },
                  ]}>
                  <TextMedium
                    text={title}
                    textStyle={[{color: Colors.black_232C28}]}
                  />
                  <View
                    style={[
                      i18next.language === 'en'
                        ? Layout.row
                        : Layout.rowReverse,
                      Layout.alignItemsCenter,
                    ]}>
                    <CustomRadioButton
                      selected={filterSearch}
                      index={index}
                      setSelected={setFilterSearch}
                      customStyle={[Layout.selfEnd, {marginBottom: 0}]}
                      customRadioStyle={[
                        {
                          width: 24,
                          height: 24,
                          borderWidth: 2,
                          borderColor:
                            filterSearch === index
                              ? Colors.primary
                              : Colors.dark_gray_676C6A,
                        },
                      ]}
                      innerCircle={[{width: 12, height: 12}]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        </View>
        <View style={[Gutters.smallBMargin]}>
          <CustomButton
            text={t('common:view_results')}
            onPress={makeFilterPerameterFunc}
            btnStyle={[{backgroundColor: Colors.primary}]}
            textStyle={[Fonts.poppinSemiBold24, {color: Colors.white}]}
          />
        </View>
      </View>
    );
  };

  const new_And_Used = () => {
    return (
      <View
        style={[
          Layout.fill,
          Gutters.littlePadding,
          Layout.column,
          Layout.justifyContentBetween,
        ]}>
        <View>
          <View
            style={[
              i18next.language === 'en' ? Layout.row : Layout.rowReverse,
              Layout.alignItemsCenter,
              Layout.justifyContentBetween,
            ]}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setShowBottomSheet(false)}
              style={[Layout.row, Layout.alignItemsCenter]}>
              <Images.svg.cross.default
                stroke={'black'}
                width={20}
                height={20}
              />
              <TextSemiBold
                text={t('common:new_and_used')}
                textStyle={[
                  Fonts.poppinSemiBold24,
                  Gutters.littleTMargin,
                  Gutters.tinyLMargin,
                  {color: Colors.black_232C28},
                ]}
              />
            </TouchableOpacity>
            {/* <TextSemiBold
              text={`2,582 ${t('common:results')}`}
              textStyle={[
                Fonts.poppinSemiBold14,
                {textTransform: 'none', color: Colors.black_232C28},
              ]}
            /> */}
          </View>
          <View style={[Layout.fill, Gutters.smallTMargin]}>
            {newUsedItem?.map((item, index) => {
              const {title, id} = item;
              return (
                <View
                  style={[
                    i18next.language === 'en' ? Layout.row : Layout.rowReverse,
                    Layout.alignItemsCenter,
                    Layout.justifyContentBetween,
                    Gutters.tinyVPadding,
                    Gutters.littleHPadding,
                    {
                      borderTopWidth: 1,
                      borderColor: Colors.gray_C9C9C9,
                    },
                  ]}>
                  <TextMedium
                    text={title}
                    textStyle={[{color: Colors.black_232C28}]}
                  />
                  <View
                    style={[
                      i18next.language === 'en'
                        ? Layout.row
                        : Layout.rowReverse,
                      Layout.alignItemsCenter,
                    ]}>
                    {/* <TextMedium
                      text={`(2,582)`}
                      textStyle={[
                        Fonts.poppinMed12,
                        Gutters.tinyRMargin,
                        {color: Colors.dark_gray_676C6A},
                      ]}
                    /> */}

                    <CustomRadioButton
                      selected={newAndUsedItem}
                      index={index}
                      setSelected={setNewAndUsedItem}
                      customStyle={[Layout.selfEnd, {marginBottom: 0}]}
                      customRadioStyle={[
                        {
                          width: 24,
                          height: 24,
                          borderWidth: 2,
                          borderColor:
                            newAndUsedItem === index
                              ? Colors.primary
                              : Colors.dark_gray_676C6A,
                        },
                      ]}
                      innerCircle={[{width: 12, height: 12}]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        </View>
        <View style={[Gutters.smallBMargin]}>
          <CustomButton
            text={t('common:view_results')}
            onPress={makeFilterPerameterFunc}
            btnStyle={[{backgroundColor: Colors.primary}]}
            textStyle={[Fonts.poppinSemiBold24, {color: Colors.white}]}
          />
        </View>
      </View>
    );
  };
  const shipping = () => {
    return (
      <View
        style={[
          Layout.fill,
          Gutters.littlePadding,
          Layout.column,
          Layout.justifyContentBetween,
        ]}>
        <View>
          <View
            style={[
              i18next.language === 'en' ? Layout.row : Layout.rowReverse,
              Layout.alignItemsCenter,
              Layout.justifyContentBetween,
            ]}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                setShippingItem(null);
                setShowBottomSheet(false);
              }}
              style={[Layout.row, Layout.alignItemsCenter]}>
              <Images.svg.cross.default
                stroke={'black'}
                width={20}
                height={20}
              />
              <TextSemiBold
                text={t('common:shipping')}
                textStyle={[
                  Fonts.poppinSemiBold24,
                  Gutters.littleTMargin,
                  Gutters.tinyLMargin,
                  {color: Colors.black_232C28},
                ]}
              />
            </TouchableOpacity>
          </View>
          <View style={[Layout.fill, Gutters.smallTMargin]}>
            {shippingData?.map((item, index) => {
              const {title, id} = item;
              return (
                <View
                  style={[
                    i18next.language === 'en' ? Layout.row : Layout.rowReverse,
                    Layout.alignItemsCenter,
                    Layout.justifyContentBetween,
                    Gutters.tinyVPadding,
                    Gutters.littleHPadding,
                    {
                      borderTopWidth: 1,
                      borderColor: Colors.gray_C9C9C9,
                    },
                  ]}>
                  <TextMedium
                    text={title}
                    textStyle={[{color: Colors.black_232C28}]}
                  />
                  <TouchableOpacity
                    onPress={() => setShippingItem(id)}
                    style={[
                      i18next.language === 'en'
                        ? Layout.row
                        : Layout.rowReverse,
                      Layout.alignItemsCenter,
                      Layout.center,
                      {
                        height: 20,
                        width: 20,
                        borderWidth: 1,
                        borderColor: Colors.black_232C28,
                      },
                    ]}>
                    {shippingItem == id && (
                      <View
                        style={{
                          height: 13,
                          width: 13,
                          borderWidth: 1,
                          backgroundColor: Colors.primary,
                        }}></View>
                    )}
                    {/* <CustomCheckBox
                      customStyle={[
                        {
                          borderColor: Colors.dark_gray_676C6A,
                        },
                      ]}
                      // selected={true}
                      index={index}
                      setSelected={v => {
                        setShippingItem(v);
                      }}
                    /> */}
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        </View>

        <View style={[Gutters.smallBMargin]}>
          <CustomButton
            text={t('common:view_results')}
            onPress={makeFilterPerameterFunc}
            btnStyle={[{backgroundColor: Colors.primary}]}
            textStyle={[Fonts.poppinSemiBold24, {color: Colors.white}]}
          />
        </View>
      </View>
    );
  };
  const PriceRange = () => {
    return (
      <View
        style={[
          Layout.fill,
          Gutters.littlePadding,
          Layout.column,
          Layout.justifyContentBetween,
        ]}>
        <View>
          <View
            style={[
              i18next.language === 'en' ? Layout.row : Layout.rowReverse,
              Layout.alignItemsCenter,
              Layout.justifyContentBetween,
              Gutters.smallBPadding,
              {
                borderBottomWidth: 1,
                borderColor: Colors.gray_C9C9C9,
              },
            ]}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setShowBottomSheet(false)}
              style={[Layout.row, Layout.alignItemsCenter]}>
              <Images.svg.cross.default
                stroke={'black'}
                width={20}
                height={20}
              />
              <TextSemiBold
                text={t('common:price_range')}
                textStyle={[
                  Fonts.poppinSemiBold24,
                  Gutters.littleTMargin,
                  Gutters.tinyLMargin,
                  {color: Colors.black_232C28},
                ]}
              />
            </TouchableOpacity>
          </View>

          <View style={[Gutters.smallTMargin]}>
            <CustomInput
              placeholder={t('common:From')}
              headingText={t('common:From')}
              headingTextStyle={[
                Fonts.poppinSemiBold16,
                {color: Colors.black_232C28},
              ]}
              inputProps={{
                onChangeText: (t: any) =>
                  setPriceValue(prevState => ({
                    ...prevState,
                    fromPrice: t,
                  })),
              }}
              backgroundStyle={[
                {
                  borderWidth: 1,
                  width: '100%',
                  backgroundColor: 'transparent',
                },
              ]}
            />
          </View>
          <View style={[Gutters.smallTMargin]}>
            <CustomInput
              placeholder={t('common:To')}
              headingText={t('common:To')}
              headingTextStyle={[
                Fonts.poppinSemiBold16,
                {color: Colors.black_232C28},
              ]}
              inputProps={{
                onChangeText: (t: any) =>
                  setPriceValue(prevState => ({
                    ...prevState,
                    toPrice: t,
                  })),
              }}
              backgroundStyle={[
                {
                  borderWidth: 1,
                  width: '100%',
                  backgroundColor: 'transparent',
                },
              ]}
            />
          </View>
        </View>

        <View style={[Gutters.smallBMargin]}>
          <CustomButton
            text={t('common:view_results')}
            onPress={makeFilterPerameterFunc}
            btnStyle={[{backgroundColor: Colors.primary}]}
            textStyle={[Fonts.poppinSemiBold24, {color: Colors.white}]}
          />
        </View>
      </View>
    );
  };
  const AuctionDate = () => {
    return (
      <View
        style={[
          Layout.fill,
          Gutters.littlePadding,
          Layout.column,
          Layout.justifyContentBetween,
        ]}>
        <View>
          <View
            style={[
              i18next.language === 'en' ? Layout.row : Layout.rowReverse,
              Layout.alignItemsCenter,
              Layout.justifyContentBetween,
              Gutters.smallBPadding,
              {
                borderBottomWidth: 1,
                borderColor: Colors.gray_C9C9C9,
              },
            ]}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setShowBottomSheet(false)}
              style={[Layout.row, Layout.alignItemsCenter]}>
              <Images.svg.cross.default
                stroke={'black'}
                width={20}
                height={20}
              />
              <TextSemiBold
                text={t('common:auction_date')}
                textStyle={[
                  Fonts.poppinSemiBold24,
                  Gutters.littleTMargin,
                  Gutters.tinyLMargin,
                  {color: Colors.black_232C28},
                ]}
              />
            </TouchableOpacity>
          </View>
          <View style={[Gutters.tinyHPadding, Gutters.smallTMargin]}>
            <CustomDatePicker
              selectDate={selectedFromDate}
              setSelectedDate={date => {
                //  const formatedDate = moment(date).format('YYYY-MM-DD');
                setSelectedFromDate(date);
              }}
              maximumDate={new Date()}
              headingText={t('common:From')}
              customHeadingStyle={[{color: Colors.black_232C28}]}
              rightIcon={true}
              rightIconName="calendar"
              customBackgroundStyle={[
                Layout.row,
                Layout.alignItemsCenter,
                Layout.justifyContentBetween,
                {
                  backgroundColor: Colors.light_grayF4F4F4,
                  borderWidth: 1,
                  borderColor: Colors.black_232C28,
                },
              ]}
            />
          </View>
          <View style={[Gutters.tinyHPadding, Gutters.smallTMargin]}>
            <CustomDatePicker
              selectDate={selectedToDate}
              setSelectedDate={date => {
                // const formatedDate = dayjs(`${date}`).format('YYYY-MM-DD');
                setSelectedToDate(date);
              }}
              maximumDate={new Date()}
              headingText={'To'}
              customHeadingStyle={[{color: Colors.black_232C28}]}
              rightIcon={true}
              rightIconName="calendar"
              customBackgroundStyle={[
                Layout.row,
                Layout.alignItemsCenter,
                Layout.justifyContentBetween,
                {
                  backgroundColor: Colors.light_grayF4F4F4,
                  borderWidth: 1,
                  borderColor: Colors.black_232C28,
                },
              ]}
            />
          </View>
        </View>
        <View style={[Gutters.smallBMargin]}>
          <CustomButton
            text={t('common:view_results')}
            onPress={makeFilterPerameterFunc}
            btnStyle={[{backgroundColor: Colors.primary}]}
            textStyle={[Fonts.poppinSemiBold24, {color: Colors.white}]}
          />
        </View>
      </View>
    );
  };
  const Location = () => {
    return (
      <View
        style={[
          Layout.fill,
          Gutters.littlePadding,
          Layout.column,
          Layout.justifyContentBetween,
        ]}>
        <View>
          <View
            style={[
              i18next.language === 'en' ? Layout.row : Layout.rowReverse,
              Layout.alignItemsCenter,
              Layout.justifyContentBetween,
              Gutters.smallBPadding,
              {
                borderBottomWidth: 1,
                borderColor: Colors.gray_C9C9C9,
              },
            ]}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setShowBottomSheet(false)}
              style={[Layout.row, Layout.alignItemsCenter]}>
              <Images.svg.cross.default
                stroke={'black'}
                width={20}
                height={20}
              />
              <TextSemiBold
                text={t('common:location')}
                textStyle={[
                  Fonts.poppinSemiBold24,
                  Gutters.littleTMargin,
                  Gutters.tinyLMargin,
                  {color: Colors.black_232C28},
                ]}
              />
            </TouchableOpacity>
            <TextSemiBold
              text={t('common:search_by_location')}
              textStyle={[Fonts.poppinSemiBold14, {color: Colors.black_232C28}]}
            />
          </View>
          <View style={[Gutters.smallTMargin]}>
            {/* <CustomDropDown
              headingText={t('common:region')}
              setSelected={v => setselectedArea({region: v})}
              data={[{key: 'All', value: 'all'}]}
              placeholder={t('common:select')}
              headingTextStyle={[{color: Colors.black_232C28}]}
              customStyle={[
                {
                  backgroundColor: Colors.light_grayF4F4F4,
                  borderWidth: 1,
                  borderColor: Colors.black_232C28,
                },
              ]}
              customListStyle={[{backgroundColor: Colors.light_grayF4F4F4}]}
            />
            <View style={[Gutters.smallVMargin]}>
              <CustomDropDown
                headingText={t('common:city')}
                setSelected={v => setselectedArea({city: v})}
                data={[
                  {key: 'Karachi', value: 'khi'},
                  {key: 'Lahore', value: 'lhr'},
                  {key: 'Islamabad', value: 'isb'},
                  {key: 'Quetta', value: 'qta'},
                  {key: 'Multan', value: 'mltn'},
                ]}
                placeholder={t('common:select')}
                headingTextStyle={[{color: Colors.black_232C28}]}
                customStyle={[
                  {
                    backgroundColor: Colors.light_grayF4F4F4,
                    borderWidth: 1,
                    borderColor: Colors.black_232C28,
                  },
                ]}
                customListStyle={[{backgroundColor: Colors.light_grayF4F4F4}]}
              />
            </View>
            <View style={[Gutters.smallBMargin]}>
              <CustomDropDown
                headingText={t('common:subrub')}
                setSelected={v => setselectedArea({subrub: v})}
                data={[
                  {key: 'Karachi', value: 'khi'},
                  {key: 'Lahore', value: 'lhr'},
                  {key: 'Islamabad', value: 'isb'},
                  {key: 'Quetta', value: 'qta'},
                  {key: 'Multan', value: 'mltn'},
                ]}
                placeholder={t('common:select')}
                headingTextStyle={[{color: Colors.black_232C28}]}
                customStyle={[
                  {
                    backgroundColor: Colors.light_grayF4F4F4,
                    borderWidth: 1,
                    borderColor: Colors.black_232C28,
                  },
                ]}
                customListStyle={[{backgroundColor: Colors.light_grayF4F4F4}]}
              />
            </View> */}

            <CustomInput
              placeholder={t('common:Region')}
              headingText={t('common:Region')}
              headingTextStyle={[
                Fonts.poppinSemiBold16,
                {color: Colors.black_232C28},
              ]}
              inputProps={{
                onChangeText: (t: any) =>
                  setselectedArea(prevState => ({
                    ...prevState,
                    region: t + ' ',
                  })),
              }}
              backgroundStyle={[
                {
                  borderWidth: 1,
                  width: '100%',
                  backgroundColor: 'transparent',
                },
              ]}
            />
          </View>

          <View style={[Gutters.smallTMargin]}>
            <CustomInput
              placeholder={t('common:District')}
              headingText={t('common:District')}
              headingTextStyle={[
                Fonts.poppinSemiBold16,
                {color: Colors.black_232C28},
              ]}
              inputProps={{
                onChangeText: (t: any) =>
                  setselectedArea(prevState => ({
                    ...prevState,
                    district: t + ' ',
                  })),
              }}
              backgroundStyle={[
                {
                  borderWidth: 1,
                  width: '100%',
                  backgroundColor: 'transparent',
                },
              ]}
            />
          </View>
          <View style={[Gutters.smallTMargin, Gutters.smallBMargin]}>
            <CustomInput
              placeholder={t('common:Subrub')}
              headingText={t('common:Subrub')}
              headingTextStyle={[
                Fonts.poppinSemiBold16,
                {color: Colors.black_232C28},
              ]}
              inputProps={{
                onChangeText: (t: any) =>
                  setselectedArea(prevState => ({
                    ...prevState,
                    subrub: t,
                  })),
              }}
              backgroundStyle={[
                {
                  borderWidth: 1,
                  width: '100%',
                  backgroundColor: 'transparent',
                },
              ]}
            />
          </View>
        </View>
        <View style={[Gutters.smallBMargin]}>
          <CustomButton
            text={t('common:view_results')}
            onPress={makeFilterPerameterFunc}
            btnStyle={[{backgroundColor: Colors.primary}]}
            textStyle={[Fonts.poppinSemiBold24, {color: Colors.white}]}
          />
        </View>
      </View>
    );
  };

  const closeBottomSheet = () => {
    setSelected(20);
    setShowBottomSheet(false);
  };

  const makeFilterPerameterFunc = async () => {
    setShowBottomSheet(false);
    setSelected(20);
    // let search = `${filterSearchParam && filterSearchParam}${
    //   categoryFilterParam && categoryFilterParam
    // }${subCategoryFilterParam && subCategoryFilterParam}${
    //   searchFilterParam && searchFilterParam
    // }${newusedItemParam && newusedItemParam}${
    //   selectedAreaParam && selectedAreaParam
    // }${fromPriceValueParam && fromPriceValueParam}${
    //   toPriceValueParam && toPriceValueParam
    // }${selectedFromDateParam && selectedFromDateParam}${
    //   selectedToDateParam && selectedToDateParam
    // }${freeShippingParam && freeShippingParam}${
    //   pickupAvailableParam && pickupAvailableParam
    // }${selectedCountry && `&country=${selectedCountry}`}`;
    // await getListDataIbuy({
    //   filters: true,
    //   pageName: 'ibuy',
    //   searchFilters: search,
    //   skip: 0,
    // });
    getData({skip: 0});
  };

  const clearAllFilter = () => {
    setNewAndUsedItem(0);
    setCategoryFilterParam('');
    setSubCategoryFilterParam('');
    setSelectedAreaParam('');
    setFilterSearchParam('');
    dispatch(setSearchFilter(''));
    setSearchText('');
    setFilterSearch(0);
    setnewUsedItemParam('');
    setShippingItem(null);
    setFromPriceValueParam('');
    setToPriceValueParam('');
    setSelectedFromDateParam('');
    setSelectedToDateParam('');
    setFreeShippingParam('');
    setPickupAvailableParam('');
    setselectedArea({
      region: '',
      district: '',
      subrub: '',
    });

    setPriceValue({
      fromPrice: null,
      toPrice: null,
    });
    setSelectedFromDate('');
    setSelectedToDate('');
    setSelected(20);

    setIsLoading(true);
    console.log('getData 00 ');

    getData({skip: 0, clear: true});
  };

  useEffect(() => {
    if (filterSearch === 0) {
      setFilterSearchParam('');
    } else if (filterSearch === 1) {
      setFilterSearchParam('&type=fixed_price');
    } else if (filterSearch === 2) {
      setFilterSearchParam('&type=auction');
    }
  }, [filterSearch]);

  useEffect(() => {
    if (searchCatagories) {
      setCategoryFilterParam(`&category=${searchCatagories}`);
    }

    if (searchSubCategory) {
      setSubCategoryFilterParam(`&sub_category=${searchSubCategory}`);
    }
  }, [searchCatagories, searchSubCategory]);

  // useEffect(() => {
  //   if (searchFilter) {
  //     setSearchFilterParam(`&title=${searchFilter}`);
  //   } else {
  //     setSearchFilterParam('');
  //   }

  //   return () => {};
  // }, [searchFilter]);

  useEffect(() => {
    if (searchCatagories) {
      // getListDataIbuy({
      //   filters: true,
      //   pageName: 'ibuy',
      //   searchFilters: `&category=${searchCatagories}${
      //     selectedCountry && `&country=${selectedCountry}`
      //   }`,
      //   skip: 0,
      // });
      getData({skip: 0});
    }
    if (searchSubCategory) {
      // getListDataIbuy({
      //   filters: true,
      //   pageName: 'ibuy',
      //   searchFilters: `&sub_category=${searchSubCategory}${
      //     selectedCountry && `&country=${selectedCountry}`
      //   }`,
      //   skip: 0,
      // });
      getData({skip: 0});
    }
    return () => {
      dispatch(setSearchCatagories(null));
      dispatch(setSearchSubCatagory(null));
      dispatch(setSearchFilter(null));
      setSearchText('');
    };
  }, [searchCatagories, searchSubCategory]);

  useEffect(() => {
    if (newAndUsedItem === 0) {
      setnewUsedItemParam('');
    } else if (newAndUsedItem === 1) {
      setnewUsedItemParam('&condition=new');
    } else if (newAndUsedItem === 2) {
      setnewUsedItemParam('&condition=used');
    }
  }, [newAndUsedItem]);

  useEffect(() => {
    if (
      selectedArea?.region === '' &&
      selectedArea?.district === '' &&
      selectedArea?.subrub === ''
    ) {
      setSelectedAreaParam(``);
    } else {
      setSelectedAreaParam(
        `&pickup_location=${selectedArea?.region}${selectedArea?.district}${selectedArea?.subrub}`,
      );
    }
  }, [selectedArea]);

  useEffect(() => {
    if (priceValue?.fromPrice != null) {
      setFromPriceValueParam(`&from_price=${priceValue?.fromPrice}`);
    }
  }, [priceValue?.fromPrice]);

  useEffect(() => {
    if (priceValue?.toPrice != null) {
      setToPriceValueParam(`&to_price=${priceValue?.toPrice}`);
    }
  }, [priceValue?.toPrice]);

  useEffect(() => {
    if (selectedFromDate === '') {
      setSelectedFromDateParam(``);
    } else {
      const fromDateFormat = dayjs(`${selectedFromDate}`).format('YYYY-MM-DD');
      setSelectedFromDateParam(`&from_end_date=${fromDateFormat}`);
    }
  }, [selectedFromDate]);

  useEffect(() => {
    if (selectedToDate === '') {
      setSelectedToDateParam(``);
    } else {
      const toDateFormat = dayjs(`${selectedToDate}`).format('YYYY-MM-DD');
      setSelectedToDateParam(`&to_end_date=${toDateFormat}`);
    }
  }, [selectedToDate]);

  useEffect(() => {
    if (shippingItem == 0) {
      setFreeShippingParam(`&shipping=free_shipping`);
    } else if (shippingItem == 1) {
      setPickupAvailableParam(`&pickup_available=true`);
    }
  }, [shippingItem]);

  useDebouncedEffect(
    () => {
      // if (searchFilter) {
      // getListDataIbuy({
      //   filters: true,
      //   pageName: 'ibuy',
      //   searchFilters: `&title=${searchFilter}${
      //     selectedCountry && `&country=${selectedCountry}`
      //   }`,
      //   skip: 0,
      // });
      getData({skip: 0}); // conflict in title
      // }
    },
    1500,
    [searchText],
  );

  useEffect(() => {
    // if (!searchCatagories && !searchSubCategory) {
    setIsLoading(true);
    console.log('getData 11 ');
    getData({skip: 0});
    // }
  }, []);
  // useEffect(() => {
  //   // if (!searchCatagories && !searchSubCategory) {
  //   setIsLoading(true);
  //   console.log('getData 11 ');
  //   if (searchFilter) {
  //     getData({skip: 0});
  //   }
  // }, []);

  const getDataAfterAddtoFav = (index, is_favourite) => {
    let dataTemp = [...listData.items];
    let item = {...dataTemp[index]};
    item.is_favourite = is_favourite;
    dataTemp[index] = item;
    dispatch(
      setlistData({
        items: dataTemp,
        pagination: listData?.pagination,
      }),
    );
  };
  const isFocused = useIsFocused();

  // useEffect(() => {
  //   if (isFocused) {
  //     // Call your function if the screen is focused and the condition is true
  //     getDataAfterAddtoFav();
  //   }
  // }, [isFocused]);

  const addRemoveFavourites = (
    id: string,
    is_favourite: boolean,
    index: any,
  ) => {
    if (!!is_favourite) {
      removeFavouriteListing(id).then(() => {
        getDataAfterAddtoFav(index, false);
      });
    } else {
      addFavoriteListing({listing: id}).then(() => {
        getDataAfterAddtoFav(index, true);
      });
    }
  };

  // const memoizedCallback = (item: any) => {
  //   return <RenderItem {...item} />;
  // };

  // const RenderItem = React.memo(({item, index}: any) => {
  //   return (
  //     <TouchableOpacity
  //       key={index}
  //       style={[
  //         Gutters.darkShadow,
  //         {
  //           width: '48%',
  //           borderRadius: 10,
  //           marginBottom: 20,
  //           backgroundColor: Colors.white,
  //         },
  //       ]}
  //       onPress={() => {
  //         dispatch(fixBottomTab(false));
  //         dispatch(selectedProduct({...item, index: index}));
  //         dispatch(setSelectedProductData({}));
  //         navigation.navigate('ProductDetailContainer' as never);
  //       }}>
  //       <TouchableOpacity
  //         onPress={() => {
  //           if (guest || !token) {
  //             showUserAlert(navigation);
  //           } else {
  //             addRemoveFavourites(item?._id, item?.is_favourite, index);
  //           }
  //         }}
  //         style={{
  //           position: 'absolute',
  //           top: item?.is_favourite ? -1 : 0,
  //           right: 0,
  //           zIndex: 1,
  //         }}>
  //         {item?.is_favourite ? (
  //           <Images.svg.rectangleGroup.default />
  //         ) : (
  //           <Images.svg.EyeRectangle.default />
  //         )}
  //       </TouchableOpacity>
  //       {envType === 'dev' && (
  //         <View
  //           style={{
  //             position: 'absolute',
  //             top: 0,
  //             left: 0,
  //             zIndex: 1,
  //             backgroundColor: 'black',
  //             height: 20,
  //             // width: 20,
  //             justifyContent: 'center',
  //             alignItems: 'center',
  //           }}>
  //           <Text style={{color: 'white'}}>{index}</Text>
  //         </View>
  //       )}
  //       <View>
  //         {item?.images && item?.images[0]?.name?.endsWith('.svg') ? (
  //           <View
  //             style={[
  //               Layout.alignItemsCenter,
  //               Layout.justifyContentCenter,
  //               {
  //                 height: 150,
  //               },
  //             ]}>
  //             <SvgUri
  //               width="100"
  //               height="100"
  //               uri={getURLPhoto(item?.images[0]?.name)}
  //               style={{
  //                 width: '100%',
  //                 height: 150,
  //                 borderTopLeftRadius: 10,
  //                 borderTopRightRadius: 10,
  //               }}
  //             />
  //           </View>
  //         ) : (
  //           <FastImage
  //             source={
  //               item?.images?.length > 0
  //                 ? {
  //                     uri: getURLPhoto(item?.images[0]?.name),
  //                   }
  //                 : require('../../theme/assets/images/user.png')
  //             }
  //             style={{
  //               width: '100%',
  //               height: 150,
  //               borderTopLeftRadius: 10,
  //               borderTopRightRadius: 10,
  //             }}
  //           />
  //         )}
  //         {item?.type === 'auction' && (
  //           <View
  //             style={[
  //               Layout.row,
  //               Layout.alignItemsCenter,
  //               Gutters.littleVPadding,
  //               Gutters.tinyHPadding,
  //               {
  //                 position: 'absolute',
  //                 bottom: 5,
  //                 left: 5,
  //                 zIndex: 1,
  //                 backgroundColor: item?.reserve_price
  //                   ? item?.reserve_met
  //                     ? Colors.primary
  //                     : Colors.gray_868e96
  //                   : Colors.gray_adb5bd,
  //                 borderRadius: 20,
  //               },
  //             ]}>
  //             {item?.reserve_price ? (
  //               item?.reserve_met ? (
  //                 <Images.svg.TickIwtach.default height={11} width={11} />
  //               ) : (
  //                 <Images.svg.SimpleCrossIcon.default height={11} width={11} />
  //               )
  //             ) : null}
  //             <Text
  //               numberOfLines={1}
  //               style={[
  //                 Fonts.poppinMed10,
  //                 // Gutters.tinyBMargin,
  //                 {
  //                   color: Colors.white,
  //                 },
  //               ]}>
  //               {item?.reserve_price
  //                 ? item?.reserve_met
  //                   ? ' Reserve Met'
  //                   : ' Reserve Met'
  //                 : 'No Reserve'}
  //             </Text>
  //           </View>
  //         )}
  //       </View>
  //       <View
  //         style={[
  //           Layout.selfCenter,
  //           Layout.screenWidth,
  //           Gutters.littleTMargin,
  //           Layout.fill,
  //           Layout.overflow,
  //           Layout.justifyContentAround,
  //           {height: '50%'},
  //         ]}>
  //         <Text
  //           numberOfLines={1}
  //           style={[
  //             Fonts.poppinMed14,
  //             Gutters.tinyTMargin,
  //             // Gutters.littleBMargin,
  //             {
  //               fontWeight: '500',
  //               color: Colors.black_232C28,
  //             },
  //           ]}>
  //           {item?.title}
  //         </Text>
  //         <View
  //           style={[
  //             Layout.alignItemsEnd,
  //             Gutters.littleVMargin,
  //             Layout.row,
  //             Layout.justifyContentBetween,
  //             Layout.alignItemsCenter,
  //             {width: '100%'},
  //           ]}>
  //           {/* {item?.pickup_location ? (
  //             <View style={[Layout.row, Layout.alignItemsCenter]}>
  //               <Images.svg.LocationTransparent.default width={15} />
  //               <Text
  //                 style={[
  //                   Fonts.poppinReg12,
  //                   Gutters.littleLMargin,
  //                   {color: Colors.black_232C28},
  //                 ]}>
  //                 {item?.pickup_location?.length > 8 &&
  //                   item?.pickup_location.slice(0, 8) + '...'}
  //               </Text>
  //             </View>
  //           ) : ( */}

  //           <View></View>
  //           {/* )} */}
  //           {item?.end_date && (
  //             <View
  //               style={{
  //                 width: '50%',
  //                 alignItems: 'flex-end',
  //               }}>
  //               <View style={[Layout.row, Layout.alignItemsCenter]}>
  //                 <Images.svg.calendar.default width={15} />
  //                 <Text
  //                   style={[
  //                     Fonts.poppinReg12,
  //                     Gutters.littleLMargin,
  //                     {color: Colors.black_232C28},
  //                   ]}>
  //                   {moment(item?.end_date).format('ddd, DD MMM')}
  //                 </Text>
  //               </View>
  //             </View>
  //           )}
  //         </View>
  //         <View
  //           style={[
  //             Layout.row,
  //             Layout.justifyContentBetween,
  //             Gutters.tinyBMargin,
  //           ]}>
  //           <View style={[Layout.row, Layout.alignItemsCenter]}>
  //             <FastImage
  //               source={
  //                 item?.user?.photo?.name
  //                   ? {
  //                       uri: `${API_URL}get-uploaded-image/${item?.user?.photo?.name}`,
  //                     }
  //                   : require('../../theme/assets/images/user.png')
  //               }
  //               style={{
  //                 width: 22,
  //                 height: 22,
  //                 borderRadius: 22 / 2,
  //               }}
  //             />
  //             {item?.user?.avg_rating_as_seller && (
  //               <View style={[Gutters.littleLMargin]}>
  //                 <StarRating
  //                   disabled={true}
  //                   maxStars={5}
  //                   starSize={16}
  //                   rating={item?.user?.avg_rating_as_seller}
  //                   fullStarColor={Colors.primary}
  //                 />
  //               </View>
  //             )}
  //           </View>
  //         </View>

  //         <View
  //           style={[
  //             Layout.row,
  //             Layout.fullWidth,
  //             Layout.justifyContentBetween,
  //             Gutters.littleTMargin,
  //             Gutters.tinyBMargin,
  //             Layout.alignItemsCenter,
  //           ]}>
  //           {item?.make_an_offer && item?.type != 'auction' ? (
  //             <View style={[{width: '50%'}]}>
  //               <TouchableOpacity
  //                 onPress={() => {
  //                   dispatch(fixBottomTab(false));
  //                   dispatch(selectedProduct({...item, index: index}));
  //                   dispatch(setSelectedProductData({}));
  //                   navigation.navigate('ProductDetailContainer' as never);
  //                 }}
  //                 style={[
  //                   Gutters.tinyPadding,
  //                   {
  //                     backgroundColor: Colors.lightGreen_DBF5EC,
  //                     borderRadius: 6,
  //                   },
  //                 ]}>
  //                 <Text
  //                   style={[
  //                     Fonts.poppinReg9,
  //                     {color: Colors.green_06975E, textAlign: 'center'},
  //                   ]}>
  //                   Send an Offer
  //                 </Text>
  //               </TouchableOpacity>
  //             </View>
  //           ) : item?.type == 'auction' ? (
  //             <View style={[{width: '50%'}]}>
  //               <Text
  //                 style={[Fonts.poppinMed12, {color: Colors.dark_gray_676C6A}]}>
  //                 Starting:
  //               </Text>
  //               <View style={[{width: '100%'}]}>
  //                 <Text
  //                   numberOfLines={3}
  //                   ellipsizeMode="tail"
  //                   style={[Fonts.poppinBold14]}>
  //                   {item?.type == 'auction'
  //                     ? t('common:nz') + ' ' + item?.start_price
  //                     : t('common:nz') + ' ' + item?.fixed_price_offer}
  //                 </Text>
  //               </View>
  //             </View>
  //           ) : (
  //             <View style={[{width: '50%'}]}></View>
  //           )}

  //           {!!item?.buy_now_price ? (
  //             <View style={[{width: '50%'}]}>
  //               <Text
  //                 style={[
  //                   Fonts.poppinMed12,
  //                   {color: Colors.primary, textAlign: 'right'},
  //                 ]}>
  //                 {item?.listing_type == 'property'
  //                   ? item?.property?.for_sale
  //                     ? 'Asking Price:'
  //                     : 'Rental Price:'
  //                   : 'Buy Now:'}
  //               </Text>

  //               <Text
  //                 style={[
  //                   Fonts.poppinBold14,
  //                   // Gutters.littleBMargin,
  //                   Layout.selfEnd,
  //                   {color: Colors.primary},
  //                 ]}>
  //                 {t('common:nz') + ' ' + item?.buy_now_price}
  //               </Text>
  //               {/* )} */}
  //             </View>
  //           ) : (
  //             item?.make_an_offer &&
  //             item?.type != 'auction' && (
  //               <View style={[{width: '50%'}]}>
  //                 <Text
  //                   style={[
  //                     Fonts.poppinMed12,
  //                     {color: Colors.dark_gray_676C6A, textAlign: 'right'},
  //                   ]}>
  //                   Starting:
  //                 </Text>

  //                 <View style={[{width: '100%'}]}>
  //                   <Text
  //                     numberOfLines={3}
  //                     ellipsizeMode="tail"
  //                     style={[Fonts.poppinBold14, Layout.selfEnd]}>
  //                     {item?.type == 'auction'
  //                       ? `${t('common:nz')} ${item?.start_price}`
  //                       : `${t('common:nz')} ${item?.fixed_price_offer}`}
  //                   </Text>
  //                 </View>
  //               </View>
  //             )
  //           )}
  //         </View>
  //       </View>
  //     </TouchableOpacity>
  //   );
  // });
  const RenderItemFlash = ({item, index}: any) => {
    return (
      <TouchableOpacity
        key={index}
        style={[
          Gutters.darkShadow,
          {
            width: '90%',
            borderRadius: 10,
            marginBottom: 20,
            backgroundColor: Colors.white,
            height: sHight(38),
          },
        ]}
        onPress={() => {
          dispatch(fixBottomTab(false));
          dispatch(selectedProduct({...item, index: index}));
          dispatch(setSelectedProductData({}));
          navigation.navigate('ProductDetailContainer' as never);
        }}>
        <TouchableOpacity
          onPress={() => {
            if (guest || !token) {
              showUserAlert(navigation);
            } else {
              addRemoveFavourites(item?._id, item?.is_favourite, index);
            }
          }}
          style={{
            position: 'absolute',
            top: item?.is_favourite ? -1 : 0,
            right: 0,
            zIndex: 1,
          }}>
          {item?.is_favourite ? (
            <Images.svg.rectangleGroup.default />
          ) : (
            <Images.svg.EyeRectangle.default />
          )}
        </TouchableOpacity>
        {envType === 'dev' && (
          <View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              zIndex: 1,
              backgroundColor: 'black',
              height: 20,
              // width: 20,
              justifyContent: 'center',
              alignItems: 'center',
            }}>
            <Text style={{color: 'white'}}>{index}</Text>
          </View>
        )}
        <View>
          {item?.images && item?.images[0]?.name?.endsWith('.svg') ? (
            <View
              style={[
                Layout.alignItemsCenter,
                Layout.justifyContentCenter,
                {
                  height: 150,
                },
              ]}>
              <SvgUri
                width="100"
                height="100"
                uri={getURLPhoto(item?.images[0]?.name)}
                style={{
                  width: '100%',
                  height: 150,
                  borderTopLeftRadius: 10,
                  borderTopRightRadius: 10,
                }}
              />
            </View>
          ) : (
            <FastImage
              source={
                item?.images?.length > 0
                  ? {
                      uri: getURLPhoto(item?.images[0]?.name),
                    }
                  : getPlaceHolderProduct()
              }
              style={{
                width: '100%',
                height: 150,
                borderTopLeftRadius: 10,
                borderTopRightRadius: 10,
              }}
            />
          )}
          {item?.type === 'auction' && (
            <View
              style={[
                Layout.row,
                Layout.alignItemsCenter,
                Gutters.littleVPadding,
                Gutters.tinyHPadding,
                {
                  position: 'absolute',
                  bottom: 5,
                  left: 5,
                  zIndex: 1,
                  backgroundColor: item?.reserve_price
                    ? item?.reserve_met
                      ? Colors.primary
                      : Colors.gray_868e96
                    : Colors.gray_adb5bd,
                  borderRadius: 20,
                },
              ]}>
              {item?.reserve_price ? (
                item?.reserve_met ? (
                  <Images.svg.TickIwtach.default height={11} width={11} />
                ) : (
                  <Images.svg.SimpleCrossIcon.default height={11} width={11} />
                )
              ) : null}
              <Text
                numberOfLines={1}
                style={[
                  Fonts.poppinMed10,
                  // Gutters.tinyBMargin,
                  {
                    color: Colors.white,
                  },
                ]}>
                {item?.reserve_price
                  ? item?.reserve_met
                    ? ' Reserve Met'
                    : ' Reserve Met'
                  : 'No Reserve'}
              </Text>
            </View>
          )}
        </View>
        <View
          style={[
            Layout.selfCenter,
            Layout.screenWidth,
            Gutters.littleTMargin,
            Layout.fill,
            Layout.overflow,
            Layout.justifyContentAround,
            {height: '50%'},
          ]}>
          <Text
            numberOfLines={1}
            style={[
              Fonts.poppinMed14,
              Gutters.tinyTMargin,
              // Gutters.littleBMargin,
              {
                fontWeight: '500',
                color: Colors.black_232C28,
              },
            ]}>
            {item?.title}
          </Text>
          <View
            style={[
              Layout.alignItemsEnd,
              Gutters.littleVMargin,
              Layout.row,
              Layout.justifyContentBetween,
              Layout.alignItemsCenter,
              {width: '100%'},
            ]}>
            {/* {item?.pickup_location ? (
              <View style={[Layout.row, Layout.alignItemsCenter]}>
                <Images.svg.LocationTransparent.default width={15} />
                <Text
                  style={[
                    Fonts.poppinReg12,
                    Gutters.littleLMargin,
                    {color: Colors.black_232C28},
                  ]}>
                  {item?.pickup_location?.length > 8 &&
                    item?.pickup_location.slice(0, 8) + '...'}
                </Text>
              </View>
            ) : ( */}

            <View></View>
            {/* )} */}
            {item?.end_date ? (
              <View
                style={{
                  width: '50%',
                  alignItems: 'flex-end',
                }}>
                <View style={[Layout.row, Layout.alignItemsCenter]}>
                  <Images.svg.calendar.default width={15} />
                  <Text
                    style={[
                      Fonts.poppinReg12,
                      Gutters.littleLMargin,
                      {color: Colors.black_232C28},
                    ]}>
                    {moment(item?.end_date).format('ddd, DD MMM')}
                  </Text>
                </View>
              </View>
            ) : null}
          </View>
          <View
            style={[
              Layout.row,
              Layout.justifyContentBetween,
              Gutters.tinyBMargin,
            ]}>
            <View style={[Layout.row, Layout.alignItemsCenter]}>
              <CustomFastImage
                url={
                  item?.user?.photo?.name
                    ? `${API_URL}get-uploaded-image/${item?.user?.photo?.name}`
                    : require('../../theme/assets/images/user.png')
                }
                customStyle={{
                  width: 22,
                  height: 22,
                  borderRadius: 22 / 2,
                }}
              />

              {item?.user?.avg_rating_as_seller && (
                <View style={[Gutters.littleLMargin]}>
                  <StarRating
                    disabled={true}
                    maxStars={5}
                    starSize={16}
                    rating={item?.user?.avg_rating_as_seller}
                    fullStarColor={Colors.primary}
                  />
                </View>
              )}
            </View>
          </View>

          <View
            style={[
              Layout.row,
              Layout.fullWidth,
              Layout.justifyContentBetween,
              Gutters.littleTMargin,
              Gutters.tinyBMargin,
              Layout.alignItemsCenter,
            ]}>
            {item?.make_an_offer && item?.type != 'auction' ? (
              <View style={[{width: '50%'}]}>
                <TouchableOpacity
                  onPress={() => {
                    dispatch(fixBottomTab(false));
                    dispatch(selectedProduct({...item, index: index}));
                    dispatch(setSelectedProductData({}));
                    navigation.navigate('ProductDetailContainer' as never);
                  }}
                  style={[
                    Gutters.tinyPadding,
                    {
                      backgroundColor: Colors.lightGreen_DBF5EC,
                      borderRadius: 6,
                    },
                  ]}>
                  <Text
                    style={[
                      Fonts.poppinReg9,
                      {color: Colors.green_06975E, textAlign: 'center'},
                    ]}>
                    Send an Offer
                  </Text>
                </TouchableOpacity>
              </View>
            ) : item?.type == 'auction' ? (
              <View style={[{width: '50%'}]}>
                <Text
                  style={[Fonts.poppinMed12, {color: Colors.dark_gray_676C6A}]}>
                  Starting:
                </Text>
                <View style={[{width: '100%'}]}>
                  <Text
                    numberOfLines={3}
                    ellipsizeMode="tail"
                    style={[Fonts.poppinBold14]}>
                    {item?.type == 'auction'
                      ? t('common:nz') + ' ' + item?.start_price
                      : t('common:nz') + ' ' + item?.fixed_price_offer}
                  </Text>
                </View>
              </View>
            ) : (
              <View style={[{width: '50%'}]}></View>
            )}

            {!!item?.buy_now_price ? (
              <View style={[{width: '50%'}]}>
                <Text
                  style={[
                    Fonts.poppinMed12,
                    {color: Colors.primary, textAlign: 'right'},
                  ]}>
                  {item?.listing_type == 'property'
                    ? item?.property?.for_sale
                      ? 'Asking Price:'
                      : 'Rental Price:'
                    : 'Buy Now:'}
                </Text>

                <Text
                  style={[
                    Fonts.poppinBold14,
                    // Gutters.littleBMargin,
                    Layout.selfEnd,
                    {color: Colors.primary},
                  ]}>
                  {t('common:nz') + ' ' + item?.buy_now_price}
                </Text>
                {/* )} */}
              </View>
            ) : (
              item?.make_an_offer &&
              item?.type != 'auction' && (
                <View style={[{width: '50%'}]}>
                  <Text
                    style={[
                      Fonts.poppinMed12,
                      {color: Colors.dark_gray_676C6A, textAlign: 'right'},
                    ]}>
                    Starting:
                  </Text>

                  <View style={[{width: '100%'}]}>
                    <Text
                      numberOfLines={3}
                      ellipsizeMode="tail"
                      style={[Fonts.poppinBold14, Layout.selfEnd]}>
                      {item?.type == 'auction'
                        ? `${t('common:nz')} ${item?.start_price}`
                        : `${t('common:nz')} ${item?.fixed_price_offer}`}
                    </Text>
                  </View>
                </View>
              )
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const fetchDataOnRefresh = async () => {
    getData({skip: 0});
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDataOnRefresh();
  };
  const LoadMoreRandomData = () => {
    // setIsLoadingBottom(true);
    let skip = listData?.pagination?.skip + listData?.pagination?.limit;
    console.log('getData 33 ');
    getData({skip: skip});
  };

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;

  return (
    <View style={[Layout.fill, {backgroundColor: Colors.white}]}>
      <CustomHeader
        title={t('common:ibuy')}
        rightIcon={true}
        navigation={navigation}
      />
      <View
        style={[
          Layout.alignItemsCenter,
          {marginLeft: '3%', marginRight: '3%'},
        ]}>
        <CustomInput
          backgroundStyle={[
            {backgroundColor: Colors.white, borderRadius: 10, borderWidth: 1},
          ]}
          lefticon={true}
          value={searchText}
          // dispatch(setSearchFilter(t));
          inputProps={{
            onChangeText: t => {
              setSearchText(t);
            },
          }}
          headingText=""
          lefticonName="searchChat"
          righticon={true}
          righticonName="filter"
          placeholder={t('common:search_keywords')}
        />
      </View>
      <View style={[]}>
        <Filters
          selected={selected}
          setShowBottomSheet={setShowBottomSheet}
          setSelected={setSelected}
        />
        <View style={[Gutters.tinyBMargin, {marginRight: '3%'}]}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              clearAllFilter();
            }}
            style={[
              Layout.center,
              Gutters.tinyLMargin,
              Gutters.xxtinyHPadding,
              {
                borderRadius: 4,
                paddingVertical: 4,
                borderWidth: 1,
                borderColor: Colors.green_06975E,
                backgroundColor: Colors.lightGreen_DBF5EC,
              },
            ]}>
            <TextSemiBold
              text="Clear"
              textStyle={[
                Fonts.poppinSemiBold16,
                {
                  color: Colors.green_06975E,
                },
              ]}
            />
          </TouchableOpacity>
        </View>
      </View>

      <SortBy sort_by={() => setSortBy(true)} />
      <View style={[Layout.fill, Gutters.smallTMargin, Layout.fill]}>
        <ScrollView
          ref={scrollViewRef}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[Layout.flexGrow]}
          style={[Layout.fill]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[Colors.primary]}
            />
          }
          onMomentumScrollBegin={() => {
            setOnEndReachedCalledDuringMomentum(false);
          }}
          onScroll={({nativeEvent}) => {
            if (isCloseToBottom(nativeEvent)) {
              if (
                !onEndReachedCalledDuringMomentum &&
                loadMoreInProcess.current == false &&
                listData?.items &&
                listData?.pagination?.skip + listData?.pagination?.limit <
                  listData?.pagination?.total
              ) {
                console.log(
                  '>>> load more',
                  listData?.items?.length,
                  listData?.pagination?.total,
                );
                loadMoreInProcess.current = true;
                setOnEndReachedCalledDuringMomentum(true);
                setIsLoadingBottom(true);
                LoadMoreRandomData();
              }
            }
          }}
          scrollEventThrottle={6}>
          <View style={[Layout.fullWidth, Gutters.tinyLMargin]}>
            {/* <FlatList
              initialNumToRender={20} // Adjust this based on your need
              maxToRenderPerBatch={20} // How many items to render per batch
              windowSize={10}
              removeClippedSubviews={true}
              keyExtractor={(item, index) => index.toString()}
              disableVirtualization={true}
              extraData={listData?.items}
              data={listData?.items}
              renderItem={memoizedCallback as any}
              columnWrapperStyle={[Layout.justifyContentBetween]}
              numColumns={2}
              scrollEnabled={true}
              contentContainerStyle={[Layout.screen, Gutters.tinyTMargin]}
              ListFooterComponent={() => {
                return (
                  <View>
                    {loadMoreInProcess.current ? (
                      <View
                        style={{
                          height: 50,
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}>
                        <ActivityIndicator
                          size="large"
                          color={Colors.primary}
                        />
                      </View>
                    ) : null}
                  </View>
                );
              }}
              // onEndReached={({distanceFromEnd}) => {
              //   console.log('>>>distanceFromEnd ', distanceFromEnd);

              //   console.log('>>onEndReached 55  ', loadMoreInProcess.current);
              //   console.log(
              //     '>>> onEndReached 55 22 ',
              //     listData?.items &&
              //       listData?.pagination?.skip + listData?.pagination?.limit <
              //         listData?.pagination?.total,
              //   );
              //   if (
              //     !onEndReachedCalledDuringMomentum &&
              //     listData?.items &&
              //     listData?.pagination?.skip + listData?.pagination?.limit <
              //       listData?.pagination?.total &&
              //     loadMoreInProcess.current == false
              //   ) {
              //     console.log(
              //       '>>> load more',
              //       listData?.items?.length,
              //       listData?.pagination?.total,
              //     );
              //     loadMoreInProcess.current = true;
              //     setOnEndReachedCalledDuringMomentum(true);
              //     LoadMoreRandomData();
              //   }
              // }}
              onEndReachedThreshold={0.6}
              onMomentumScrollBegin={() => {
                setOnEndReachedCalledDuringMomentum(false);
              }}
              ListEmptyComponent={() => (
                <View
                  style={[Layout.fill, Layout.center, {height: sHight(55)}]}>
                  <TextSemiBold
                    text="No data found "
                    textStyle={[
                      Fonts.poppinSemiBold20,
                      {color: Colors.black_232C28},
                    ]}
                  />
                </View>
              )}
            /> */}
            <FlashList
              numColumns={2}
              // getItemType={ItemType}
              estimatedItemSize={439}
              // onViewableItemsChanged={() => {
              //   console.log('>> onViewableItemsChanged ');
              // }}
              viewabilityConfig={viewabilityConfig}
              removeClippedSubviews
              // ref={scrollRef}
              // ItemSeparatorComponent={Separator}
              // ListHeaderComponent={FeedHeader}
              extraData={listData?.items || []}
              data={listData?.items || []}
              ListEmptyComponent={() => (
                <View
                  style={[Layout.fill, Layout.center, {height: sHight(55)}]}>
                  <TextSemiBold
                    text="No data found "
                    textStyle={[
                      Fonts.poppinSemiBold20,
                      {color: Colors.black_232C28},
                    ]}
                  />
                </View>
              )}
              renderItem={RenderItemFlash}
              keyExtractor={(item, index) => index.toString()}
              onScrollEndDrag={() => {
                console.log('>>> onScrollEnd ');
              }}
              onEndReachedThreshold={0.3}
              onEndReached={async () => {
                console.log('>> onEndReached');
              }}
              onRefresh={async () => {
                console.log('>> onRefresh');
              }}
              refreshing={false}
              ListFooterComponent={() => {
                return (
                  <View>
                    {isLoadingBottom &&
                    !isLoading &&
                    listData?.items?.length > 0 ? (
                      <View
                        style={{
                          height: 50,
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}>
                        <ActivityIndicator
                          size="large"
                          color={Colors.primary}
                        />
                      </View>
                    ) : null}
                  </View>
                );
              }}
            />
          </View>
        </ScrollView>
      </View>
      <CustomBottomSheet
        height={'60%'}
        visible={sortBy}
        setShowBottomSheet={() => setSortBy(false)}>
        <View style={[Layout.fill, Gutters.littlePadding]}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[Layout.flexGrow, Gutters.smallBMargin]}
            style={[Layout.fill]}>
            {SortByFixedPrice?.map((item, index) => (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  setsortByCatagory(index), setSortBy(false);
                }}
                style={[
                  Gutters.smallHPadding,
                  Gutters.tinyVPadding,
                  Gutters.tinyBMargin,
                  {
                    backgroundColor:
                      sortByCatagory === index
                        ? Colors.light_grayF4F4F4
                        : 'transparent',
                    borderRadius: 4,
                  },
                ]}>
                <View
                  style={[
                    i18next.language === 'en' ? Layout.row : Layout.rowReverse,
                    Layout.alignItemsCenter,
                  ]}>
                  <View
                    style={[
                      {
                        width: 5,
                        height: 5,
                        borderRadius: 100,
                        backgroundColor: Colors.dark_gray_676C6A,
                      },
                    ]}
                  />
                  <TextRegular
                    text={
                      item?.title?.length > 20
                        ? item?.title?.slice(0, 20) + '...'
                        : item?.title
                    }
                    textStyle={[
                      Fonts.poppinReg20,
                      Gutters.tinyLMargin,
                      {color: Colors.black_232C28},
                    ]}
                  />
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </CustomBottomSheet>
      <CustomBottomSheet
        height={'70%'}
        visible={ShowBottomSheet}
        setShowBottomSheet={setShowBottomSheet}
        icon={false}>
        <TouchableWithoutFeedback style={[Layout.fill]}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[Layout.flexGrow]}
            nestedScrollEnabled={true}
            style={[Layout.fill]}>
            {selected === 'filter_search' && showFilter('filter_search')
              ? itemType()
              : selected === 'new_used' && showFilter('new_used')
              ? new_And_Used()
              : selected === 'location' && showFilter('location')
              ? Location()
              : selected === 'shipping' && showFilter('shipping')
              ? shipping()
              : selected === 'price' && showFilter('price')
              ? PriceRange()
              : selected === 'end_date' &&
                showFilter('end_date') &&
                AuctionDate()}
          </ScrollView>
        </TouchableWithoutFeedback>
      </CustomBottomSheet>
      <CustomLoading
        isLoading={isLoading || isLoadingRemoveFav || isLoadingAddFav}
      />
    </View>
  );
};

export default IBuyContainer;
