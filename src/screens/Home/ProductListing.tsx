import {useNavigation} from '@react-navigation/native';
import moment from 'moment';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import StarRating from 'react-native-star-rating';
import {useDispatch, useSelector} from 'react-redux';
import {
  CustomFastImage,
  CustomLoading,
  CustomPageLoading,
} from '../../components';
import {useTheme} from '../../hooks';
import {
  useAddFavouriteListingMutation,
  useRemoveFavouriteListingMutation,
} from '../../services/modules/home/favouriteListing';
import {selectedProduct} from '../../store/productDetail/ProductDetailSlice';
import {fixBottomTab} from '../../store/stack/StackSlice';
import {RootState} from '../../store/store';
import {
  getPlaceHolderProduct,
  getURLPhoto,
  showUserAlert,
  toastDangerMessage,
} from '../../utils/helpers';
import {API_URL} from '../../config';
import {
  setlistData,
  setlistDataUser,
  setSelectedProductData,
} from '../../store/Listings';
import {SvgUri} from 'react-native-svg';
import {setApiCallNearMe} from '../../store/home/ListingSlice';
import {FlashList} from '@shopify/flash-list';
import {sHight} from '../../utils/ScreenDimentions';

const ProductListing = ({
  scrollEnabled,
  data,
  hideNoData,
  loadMore,
  getInitialDataSeller,
  isSeller,
}: any) => {
  const {Layout, Gutters, Colors, Fonts, Images} = useTheme();
  const home_listing = useSelector(
    (state: RootState) => state.homeListing?.home_listing,
  );
  data = data ?? home_listing;

  const navigation = useNavigation();
  const dispatch = useDispatch();

  const [
    onEndReachedCalledDuringMomentum,
    setOnEndReachedCalledDuringMomentum,
  ] = useState(false);
  const [isLoadingBottom, setIsLoadingBottom] = useState(false);

  const [removeFavouriteListing, {isLoading: removeFavLoading}] =
    useRemoveFavouriteListingMutation();
  const [addFavoriteListing, {isLoading: addFavLoading}] =
    useAddFavouriteListingMutation();
  const guest = useSelector((state: RootState) => state?.auth?.guest);
  const token = useSelector((state: RootState) => state?.auth?.token);
  const listDataUser = useSelector((state: any) => state?.list?.listDataUser);
  const listData = useSelector((state: any) => state?.list?.listData);

  const getDataAfterAddtoFavUser = (index, is_favourite) => {
    let dataTemp = [...listDataUser.items];
    let item = {...dataTemp[index]};
    item.is_favourite = is_favourite;
    dataTemp[index] = item;
    dispatch(
      setlistDataUser({
        items: dataTemp,
        pagination: listDataUser?.pagination,
      }),
    );
  };
  const updateFavouriteStatusListing = (arr, id, newStatus) => {
    return arr.map(item => {
      if (item._id === id) {
        return {
          ...item,
          is_favourite: newStatus,
        };
      }
      return item;
    });
  };
  const addRemoveFavourites = (
    id: string,
    is_favourite: boolean,
    index: any,
  ) => {
    if (!!is_favourite) {
      removeFavouriteListing(id).then(() => {
        if (isSeller) {
          getDataAfterAddtoFavUser(index, false);
          let body = {
            items:
              updateFavouriteStatusListing(listData?.items, id, false) || [],
            pagination: listData?.pagination,
          };
          dispatch(setlistData(body));
        }
      });
    } else {
      addFavoriteListing({listing: id}).then(() => {
        if (isSeller) {
          getDataAfterAddtoFavUser(index, true);

          let body = {
            items:
              updateFavouriteStatusListing(listData?.items, id, true) || [],
            pagination: listData?.pagination,
          };

          dispatch(setlistData(body));
        }
      });
    }
    getInitialDataSeller && getInitialDataSeller();
    dispatch(setApiCallNearMe(true));
  };

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;
  // const memoizedCallback = (item: any) => {
  //   return <RenderItem {...item} />;
  // };

  // const RenderItem = ({item, index}: any) => {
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
  //         dispatch(
  //           selectedProduct({...item, index: index, isSeller: isSeller}),
  //         );
  //         dispatch(setSelectedProductData({}));
  //         navigation.push('ProductDetailContainer' as never);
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
  //             {/* {showTriangleImage && (
  //               <TouchableOpacity
  //                 onPress={() => {
  //                   if (typeof id === 'string') {
  //                     deleteItem(id);
  //                   }
  //                 }}
  //                 style={{position: 'absolute', top: -1, right: 0}}>
  //                 <Images.svg.rectangleGroup.default />
  //               </TouchableOpacity>
  //             )} */}
  //           </View>
  //         ) : (
  //           <FastImage
  //             source={
  //               item?.images?.length > 0
  //                 ? {
  //                     uri: getURLPhoto(item?.images[0]?.name),
  //                   }
  //                 : getStaticImage(false)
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
  //             // Gutters.tinyBMargin,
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
  //           <View />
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
  //             {item?.user?.photo?.name?.endsWith('.svg') ? (
  //               <View
  //                 style={[
  //                   Layout.alignItemsCenter,
  //                   Layout.justifyContentCenter,
  //                   {
  //                     height: 22,

  //                     backgroundColor: Colors.primary,
  //                   },
  //                 ]}>
  //                 <SvgUri
  //                   width="100"
  //                   height="100"
  //                   uri={getURLPhoto(item?.user?.photo?.name)}
  //                   style={{
  //                     // width: '100%',

  //                     backgroundColor: Colors.primary,
  //                     width: 22,
  //                     height: 22,
  //                     borderRadius: 22 / 2,
  //                   }}
  //                 />
  //               </View>
  //             ) : (
  //               <FastImage
  //                 source={
  //                   item?.user?.photo?.name
  //                     ? {
  //                         uri: `${API_URL}get-uploaded-image/${item?.user?.photo?.name}`,
  //                       }
  //                     : require('../../theme/assets/images/user.png')
  //                 }
  //                 style={{
  //                   width: 22,
  //                   height: 22,
  //                   borderRadius: 22 / 2,
  //                 }}
  //               />
  //             )}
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
  //             <View style={[]}>
  //               <TouchableOpacity
  //                 onPress={() => {
  //                   dispatch(fixBottomTab(false));
  //                   selectedProduct({
  //                     ...item,
  //                     index: index,
  //                     isSeller: isSeller,
  //                   }),
  //                     dispatch(setSelectedProductData({}));
  //                   navigation.push('ProductDetailContainer' as never);
  //                 }}
  //                 style={[
  //                   Gutters.tinyVPadding,
  //                   {
  //                     backgroundColor: Colors.lightGreen_DBF5EC,
  //                     borderRadius: 6,
  //                     paddingHorizontal: 5,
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
  //                     ? `${t('common:nz')} ${item?.start_price}`
  //                     : `${t('common:nz')} ${item?.fixed_price_offer}`}
  //                 </Text>
  //               </View>
  //             </View>
  //           ) : (
  //             <View style={[{width: '50%'}]}></View>
  //           )}

  //           {!!item?.buy_now_price ? (
  //             <View style={[{width: '50%'}]}>
  //               <Text
  //                 numberOfLines={1}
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
  // };
  const RenderItemFlashList = ({item, index}: any) => {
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
            height: sHight(36),
          },
        ]}
        onPress={() => {
          dispatch(fixBottomTab(false));
          dispatch(
            selectedProduct({...item, index: index, isSeller: isSeller}),
          );
          dispatch(setSelectedProductData({}));
          navigation.push('ProductDetailContainer' as never);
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
              // Gutters.tinyBMargin,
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
            <View />
            {item?.end_date && (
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
            )}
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
              <View style={[]}>
                <TouchableOpacity
                  onPress={() => {
                    dispatch(fixBottomTab(false));
                    dispatch(
                      selectedProduct({
                        ...item,
                        index: index,
                        isSeller: isSeller,
                      }),
                    );
                    dispatch(setSelectedProductData({}));
                    navigation.push('ProductDetailContainer' as never);
                  }}
                  style={[
                    Gutters.tinyVPadding,
                    {
                      backgroundColor: Colors.lightGreen_DBF5EC,
                      borderRadius: 6,
                      paddingHorizontal: 5,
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
                      ? `${t('common:nz')} ${item?.start_price}`
                      : `${t('common:nz')} ${item?.fixed_price_offer}`}
                  </Text>
                </View>
              </View>
            ) : (
              <View style={[{width: '50%'}]}></View>
            )}

            {!!item?.buy_now_price ? (
              <View style={[{width: '50%'}]}>
                <Text
                  numberOfLines={1}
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

  return (
    <View style={[Layout.fill]}>
      {
        data?.length > 0 ? (
          // <FlatList
          //   extraData={data}
          //   data={data}
          //   renderItem={memoizedCallback as any}
          //   columnWrapperStyle={[Layout.justifyContentBetween]}
          //   numColumns={2}
          //   scrollEnabled={scrollEnabled ? scrollEnabled : false}
          //   contentContainerStyle={[Layout.screen, Gutters.tinyTMargin]}
          //   ListFooterComponent={() => {
          //     return (
          //       <View>
          //         {isLoadingBottom ? (
          //           <View
          //             style={{
          //               height: 50,
          //               justifyContent: 'center',
          //               alignItems: 'center',
          //             }}>
          //             <ActivityIndicator size="large" color={Colors.primary} />
          //           </View>
          //         ) : null}
          //       </View>
          //     );
          //   }}
          //   onEndReached={({distanceFromEnd}) => {
          //     if (!onEndReachedCalledDuringMomentum) {
          //       if (loadMore) {
          //         setIsLoadingBottom(true);
          //         loadMore();
          //         setTimeout(() => {
          //           setIsLoadingBottom(false);
          //         }, 3000);
          //       }
          //       setOnEndReachedCalledDuringMomentum(true);
          //     }
          //   }}
          //   onEndReachedThreshold={0.6}
          //   onMomentumScrollBegin={() => {
          //     setOnEndReachedCalledDuringMomentum(false);
          //   }}
          // />

          <View style={[Layout.fullWidth, Gutters.tinyLMargin]}>
            <FlashList
              scrollEnabled={scrollEnabled ? scrollEnabled : false}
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
              extraData={data || []}
              data={data || []}
              renderItem={RenderItemFlashList}
              keyExtractor={(item, index) => index.toString()}
              onScrollEndDrag={() => {
                console.log('>>> onScrollEnd ');
              }}
              onEndReachedThreshold={0.6}
              onMomentumScrollBegin={() => {
                setOnEndReachedCalledDuringMomentum(false);
              }}
              onEndReached={() => {
                if (!onEndReachedCalledDuringMomentum) {
                  if (loadMore) {
                    setIsLoadingBottom(true);
                    loadMore();
                    setTimeout(() => {
                      setIsLoadingBottom(false);
                    }, 3000);
                  }
                  setOnEndReachedCalledDuringMomentum(true);
                }
              }}
              onRefresh={async () => {
                console.log('>> onRefresh');
              }}
              refreshing={false}
              ListFooterComponent={() => {
                return (
                  <View>
                    {isLoadingBottom ? (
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
        ) : hideNoData ? null : (
          <View style={[Layout.fill, Layout.center]}>
            <Text
              style={[
                Fonts.poppinMed16,
                Gutters.smallTMargin,
                {color: Colors.black_232C28},
              ]}>
              {t('common:no_data_found')}
            </Text>
          </View>
        )
        //  (
        //   <CustomPageLoading />
        // )
      }
      <CustomLoading isLoading={addFavLoading || removeFavLoading} />
    </View>
  );
};

export default ProductListing;
