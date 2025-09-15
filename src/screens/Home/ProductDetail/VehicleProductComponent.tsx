import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
import {useTheme} from '../../../hooks';
import {
  BidAndBuyDetail,
  BidHistory,
  Detail,
  MakeOffer,
  PaymentOption,
  SellerAccount,
  ShippingAndPickup,
} from '.';
import {useDispatch, useSelector} from 'react-redux';
import {RootState} from '../../../store/store';
import {useLazyGetSelectedProductDataQuery} from '../../../services/modules/Listings/getSelectedProductData';
import {useNavigation} from '@react-navigation/native';
import moment from 'moment';
import BuyingDetailProperty from './BuyingDetailProperty';
import PropertyFeatures from './PropertyFeatures';
import PropertyParking from './PropertyParking';
import VehicleFeatures from './VehicleFeatures';
import {Colors} from '../../../theme/Variables';
import {showUserAlert} from '../../../utils/helpers';
import {
  dropdownCondition,
  dropdownPaymentOption,
} from '../../../utils/dummyData';
import {allMessages, setAllUserMessages} from '../../../store/chats/chats';
import AuctionWinnerDialog from './AuctionWinnerDialog';
import {sWidth} from '../../../utils/ScreenDimentions';

const SimpleProductComponent = () => {
  const {Layout, Colors, Fonts, Gutters, Images} = useTheme();

  const navigation = useNavigation();
  const dispatch = useDispatch();
  const selected_product = useSelector(
    (state: RootState) => state.product?.selected_product,
  );
  const user_data = useSelector((state: RootState) => state.auth?.user_data);
  const token = useSelector((state: RootState) => state.auth?.token);

  const [getSelectedProductData, {isLoading}] =
    useLazyGetSelectedProductDataQuery();
  const selectedProductData = useSelector(
    (state: any) => state?.list?.selectedProductData,
  );
  const previouColorRenderGray = useRef(false);
  const getData = async () => {
    await getSelectedProductData({
      product_id: selected_product?._id,
    });
  };
  useEffect(() => {
    getData();
  }, [selected_product]);
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      // The screen is focused
      // Call any action
      previouColorRenderGray.current = false;
    });

    // Return the function to unsubscribe from the event so it gets removed on unmount
    return unsubscribe;
  }, [navigation]);

  const renderItemDetails = (title, value, long) => {
    if (long) {
      if (previouColorRenderGray.current) {
        // previouColorRenderGray.current = false;
        return (
          <View>
            <View
              style={[
                Layout.row,
                Layout.justifyContentBetween,
                Gutters.xTinyVPadding,
                Gutters.tinyHPadding,
              ]}>
              <Text style={[styles.subheading]}>{title}</Text>
            </View>
            <View
              style={[
                Layout.row,
                Layout.justifyContentBetween,
                Gutters.xTinyVPadding,
                Gutters.tinyHPadding,

                {backgroundColor: Colors.light_grayF4F4F4, marginTop: 2},
              ]}>
              <Text style={[styles.subheading]}>{value ?? '-'}</Text>
            </View>
          </View>
        );
      } else {
        // previouColorRenderGray.current = true;
        return (
          <View>
            <View
              style={[
                Layout.row,
                Layout.justifyContentBetween,
                Gutters.xTinyVPadding,
                Gutters.tinyHPadding,

                {backgroundColor: Colors.light_grayF4F4F4, marginTop: 2},
              ]}>
              <Text style={[styles.subheading]}>{title}</Text>
            </View>
            <View
              style={[
                Layout.row,
                Layout.justifyContentBetween,
                Gutters.xTinyVPadding,
                Gutters.tinyHPadding,
              ]}>
              <Text style={[styles.subheading]}>{value ?? '-'}</Text>
            </View>
          </View>
        );
      }
    } else if (previouColorRenderGray.current) {
      previouColorRenderGray.current = false;
      return (
        <View
          style={[
            Layout.row,
            Layout.justifyContentBetween,
            Gutters.xTinyVPadding,
            Gutters.tinyHPadding,
          ]}>
          <Text style={[styles.subheading, {textTransform: 'none'}]}>
            {title}
          </Text>
          <Text style={[styles.subheading, {maxWidth: '50%'}]}>
            {value ?? '-'}
          </Text>
        </View>
      );
    } else {
      previouColorRenderGray.current = true;
      return (
        <View
          style={[
            Layout.row,
            Layout.justifyContentBetween,
            Gutters.xTinyVPadding,
            Gutters.tinyHPadding,
            {backgroundColor: Colors.light_grayF4F4F4},
          ]}>
          <Text style={[styles.subheading]}>{title}</Text>
          <Text style={[styles.subheading, {maxWidth: '50%'}]}>
            {value ?? '-'}
          </Text>
        </View>
      );
    }
  };

  return (
    <View style={[Layout.fill]}>
      <ScrollView style={[Layout.fill]}>
        <BidAndBuyDetail />

        {selectedProductData?.make_an_offer &&
          selectedProductData?.status != 'sold' && <MakeOffer />}

        {selectedProductData?.type === 'auction' &&
          selectedProductData?.status == 'sold' &&
          selectedProductData?.buyer?._id === user_data?._id && (
            <AuctionWinnerDialog />
          )}
        {selectedProductData?.type === 'auction' && <BidHistory />}

        <View
          style={[
            Layout.screenWidth,
            Gutters.xTinyTMargin,
            Layout.selfCenter,
            Gutters.tinyBMargin,
          ]}>
          <Text style={[Fonts.poppinSemiBold22, Gutters.tinyBMargin]}>
            Vehicle Information
          </Text>

          {renderItemDetails('Make', selectedProductData?.make)}
          {/* <View
            style={[
              Layout.row,
              Layout.justifyContentBetween,
              Gutters.xTinyVPadding,
              Gutters.tinyHPadding,
              {backgroundColor: Colors.light_grayF4F4F4},
            ]}>
            <Text style={[styles.subheading]}>Make</Text>
            <Text style={[styles.subheading]}>
              {selectedProductData?.make ?? '-'}
            </Text>
          </View> */}
          {renderItemDetails('Model', selectedProductData.model)}
          {/* <View
            style={[
              Layout.row,
              Layout.justifyContentBetween,
              Gutters.xTinyVPadding,
              Gutters.tinyHPadding,
            ]}>
            <Text style={[styles.subheading]}>Model</Text>
            <Text style={[styles.subheading]}>
              {selectedProductData.model ?? '-'}
            </Text>
          </View> */}
          {
            !!selectedProductData?.vehicle?.model_detail &&
              renderItemDetails(
                'Model details',
                selectedProductData?.vehicle?.model_detail,
                true,
              )
            // <View>
            //   <View
            //     style={[
            //       Layout.row,
            //       Layout.justifyContentBetween,
            //       Gutters.xTinyVPadding,
            //       Gutters.tinyHPadding,
            //       {backgroundColor: Colors.light_grayF4F4F4},
            //     ]}>
            //     <Text style={[styles.subheading]}>Model details</Text>
            //   </View>
            //   <View
            //     style={[
            //       Layout.row,
            //       Layout.justifyContentBetween,
            //       Gutters.xTinyVPadding,
            //       Gutters.tinyHPadding,
            //     ]}>
            //     <Text style={[styles.subheading]}>
            //       {selectedProductData?.vehicle?.model_detail ?? '-'}
            //     </Text>
            //   </View>
            // </View>
          }

          {
            !!selectedProductData?.vehicle?.import_history &&
              renderItemDetails(
                'Import history',
                selectedProductData?.vehicle?.import_history,
              )
            // <View
            //   style={[
            //     Layout.row,
            //     Layout.justifyContentBetween,
            //     Gutters.xTinyVPadding,
            //     Gutters.tinyHPadding,
            //     {backgroundColor: Colors.light_grayF4F4F4},
            //   ]}>
            //   <Text style={[styles.subheading]}>Import history</Text>
            //   <Text style={[styles.subheading, {maxWidth: '50%'}]}>
            //     {selectedProductData?.vehicle?.import_history ?? '-'}
            //   </Text>
            // </View>
          }
          {renderItemDetails('Body Style', selectedProductData?.vehicle?.body)}
          {/* <View
            style={[
              Layout.row,
              Layout.justifyContentBetween,
              Gutters.xTinyVPadding,
              Gutters.tinyHPadding,
            ]}>
            <Text style={[styles.subheading]}>Body Style</Text>
            <Text style={[styles.subheading]}>
              {selectedProductData?.vehicle?.body ?? '-'}
            </Text>
          </View> */}
          {
            !!selectedProductData?.vehicle?.no_of_seats &&
              renderItemDetails(
                'Seats',
                selectedProductData?.vehicle?.no_of_seats,
              )
            // <View
            //   style={[
            //     Layout.row,
            //     Layout.justifyContentBetween,
            //     Gutters.xTinyVPadding,
            //     Gutters.tinyHPadding,
            //     {backgroundColor: Colors.light_grayF4F4F4},
            //   ]}>
            //   <Text style={[styles.subheading]}>Seats</Text>
            //   <Text style={[styles.subheading]}>
            //     {selectedProductData?.vehicle?.no_of_seats ?? '-'}
            //   </Text>
            // </View>
          }
          {
            !!selectedProductData?.vehicle?.no_of_doors &&
              renderItemDetails(
                'Doors',
                selectedProductData?.vehicle?.no_of_doors,
              )
            // <View
            //   style={[
            //     Layout.row,
            //     Layout.justifyContentBetween,
            //     Gutters.xTinyVPadding,
            //     Gutters.tinyHPadding,
            //   ]}>
            //   <Text style={[styles.subheading]}>Doors</Text>
            //   <Text style={[styles.subheading]}>
            //     {selectedProductData?.vehicle?.no_of_doors ?? '-'}
            //   </Text>
            // </View>
          }
          {
            !!selectedProductData?.vehicle?.previous_owners &&
              renderItemDetails(
                'Previous owners',
                selectedProductData?.vehicle?.previous_owners,
              )
            // <View
            //   style={[
            //     Layout.row,
            //     Layout.justifyContentBetween,
            //     Gutters.xTinyVPadding,
            //     Gutters.tinyHPadding,
            //     {backgroundColor: Colors.light_grayF4F4F4},
            //   ]}>
            //   <Text style={[styles.subheading]}>Previous owners</Text>
            //   <Text style={[styles.subheading, {maxWidth: '60%'}]}>
            //     {selectedProductData?.vehicle?.previous_owners ?? '-'}
            //   </Text>
            // </View>
          }
          {renderItemDetails('Year', selectedProductData?.vehicle?.year)}
          {/* <View
            style={[
              Layout.row,
              Layout.justifyContentBetween,
              Gutters.xTinyVPadding,
              Gutters.tinyHPadding,
            ]}>
            <Text style={[styles.subheading]}>Year</Text>
            <Text style={[styles.subheading]}>
              {selectedProductData?.vehicle?.year ?? '-'}
            </Text>
          </View> */}
          {renderItemDetails(
            'Kilometers',
            selectedProductData?.vehicle?.kilometers,
          )}
          {/* <View
            style={[
              Layout.row,
              Layout.justifyContentBetween,
              Gutters.xTinyVPadding,
              Gutters.tinyHPadding,
              {backgroundColor: Colors.light_grayF4F4F4},
            ]}>
            <Text style={[styles.subheading]}>Kilometers</Text>
            <Text style={[styles.subheading]}>
              {selectedProductData?.vehicle?.kilometers ?? '-'}
            </Text>
          </View> */}
          {
            !!selectedProductData?.vehicle?.color &&
              renderItemDetails('Colour', selectedProductData?.vehicle?.color)
            // <View
            //   style={[
            //     Layout.row,
            //     Layout.justifyContentBetween,
            //     Gutters.xTinyVPadding,
            //     Gutters.tinyHPadding,
            //   ]}>
            //   <Text style={[styles.subheading]}>Colour</Text>
            //   <Text style={[styles.subheading]}>
            //     {selectedProductData?.vehicle?.color ?? '-'}
            //   </Text>
            // </View>
          }
          {
            !!selectedProductData?.vehicle?.vin &&
              renderItemDetails('VIN Number', selectedProductData?.vehicle?.vin)
            // <View
            //   style={[
            //     Layout.row,
            //     Layout.justifyContentBetween,
            //     Gutters.xTinyVPadding,
            //     Gutters.tinyHPadding,
            //   ]}>
            //   <Text style={[styles.subheading, {textTransform: 'none'}]}>
            //     VIN Number
            //   </Text>
            //   <Text style={[styles.subheading]}>
            //     {selectedProductData?.vehicle?.vin ?? '-'}
            //   </Text>
            // </View>
          }
          {renderItemDetails(
            'Condition',
            selectedProductData?.condition == dropdownCondition[0].value
              ? dropdownCondition[0].key
              : dropdownCondition[1].key,
          )}
          {/* <View
            style={[
              Layout.row,
              Layout.justifyContentBetween,
              Gutters.xTinyVPadding,
              Gutters.tinyHPadding,
              {backgroundColor: Colors.light_grayF4F4F4},
            ]}>
            <Text style={[styles.subheading]}>Condition</Text>
            <Text style={[styles.subheading]}>
              {selectedProductData?.condition
                ? selectedProductData?.condition == dropdownCondition[0].value
                  ? dropdownCondition[0].key
                  : dropdownCondition[1].key
                : '-'}
            </Text>
          </View> */}

          {/* <View
            style={[
              Layout.row,
              Layout.justifyContentBetween,
              Gutters.xTinyVPadding,
              Gutters.tinyHPadding,
            ]}>
            <Text style={[styles.subheading]}>Shipping cost</Text>
            <Text style={[styles.subheading, {textTransform: 'none'}]}>
              {selectedProductData?.shipping?.amount
                ? `${t('common:nz')} ${selectedProductData?.shipping?.amount}`
                : '-'}
            </Text>
          </View> */}
          {/* {renderItemDetails(
            'Payment Option',
            selectedProductData?.payment_option ==
              dropdownPaymentOption[0]?.value
              ? dropdownPaymentOption[0]?.key
              : selectedProductData?.payment_option ==
                dropdownPaymentOption[1]?.value
              ? dropdownPaymentOption[1]?.key
              : selectedProductData?.payment_option ==
                dropdownPaymentOption[2]?.value
              ? dropdownPaymentOption[2]?.key
              : '',
          )} */}
          {/* <View
            style={[
              Layout.row,
              Layout.justifyContentBetween,
              Gutters.xTinyVPadding,
              Gutters.tinyHPadding,
            ]}>
            <Text style={[styles.subheading]}>Payment Option</Text>
            <Text style={[styles.subheading]}>
              {selectedProductData?.payment_option ==
              dropdownPaymentOption[0]?.value
                ? dropdownPaymentOption[0]?.key
                : selectedProductData?.payment_option ==
                  dropdownPaymentOption[1]?.value
                ? dropdownPaymentOption[1]?.key
                : selectedProductData?.payment_option ==
                  dropdownPaymentOption[2]?.value
                ? dropdownPaymentOption[2]?.key
                : ''}
            </Text>
          </View> */}
          {renderItemDetails(
            'Description',
            selectedProductData?.description,
            true,
          )}
          {/* <View
            style={[
              Layout.row,
              Layout.justifyContentBetween,
              Gutters.xTinyVPadding,
              Gutters.tinyHPadding,
              {backgroundColor: Colors.light_grayF4F4F4},
            ]}>
            <Text style={[styles.subheading]}>Description</Text>
          </View>
          <View
            style={[
              Layout.row,
              Layout.justifyContentBetween,
              Gutters.xTinyVPadding,
              Gutters.tinyHPadding,
            ]}>
            <Text style={[styles.subheading]}>
              {selectedProductData?.description ?? '-'}
            </Text>
          </View> */}
        </View>
        <ShippingAndPickup />

        {selectedProductData?.listing_type != 'property' && (
          <View
            style={[
              Layout.fullWidth,
              Gutters.borderTWidth,
              Gutters.xTinyTMargin,
              Gutters.smallTPadding,
              {borderColor: Colors.gray_C9C9C9},
            ]}>
            <View style={[Layout.screenWidth, Layout.selfCenter]}>
              <Text style={[Fonts.poppinSemiBold22]}>{'Payment Option'}</Text>
              <View
                style={[
                  Layout.row,
                  Layout.justifyContentBetween,
                  Gutters.xTinyVPadding,
                  Gutters.tinyTMargin,
                  Gutters.tinyHPadding,
                  {
                    backgroundColor: Colors.white,
                  },
                ]}>
                <Text style={[styles.subheading]}>
                  {selectedProductData?.payment_option ==
                  dropdownPaymentOption[0]?.value
                    ? dropdownPaymentOption[0]?.key
                    : selectedProductData?.payment_option ==
                      dropdownPaymentOption[1]?.value
                    ? dropdownPaymentOption[1]?.key
                    : selectedProductData?.payment_option ==
                      dropdownPaymentOption[2]?.value
                    ? dropdownPaymentOption[2]?.key
                    : ''}
                </Text>
              </View>
            </View>
          </View>
        )}

        <VehicleFeatures />

        <View
          style={[
            Layout.fullWidth,
            Gutters.borderBWidth,
            Gutters.mediumVPadding,
            {borderColor: Colors.gray_C9C9C9},
          ]}>
          <View style={[Layout.screenWidth, Layout.selfCenter]}>
            <Text
              style={[
                Fonts.poppinSemiBold22,
                Gutters.tinyBMargin,
                {color: Colors.black_232C28},
              ]}>
              Background Check
            </Text>
            <View
              style={[
                Gutters.smallVPadding,
                Gutters.xTinyHPadding,
                Gutters.borderWidth,
                Gutters.tinyRadius,
              ]}>
              <View
                style={[
                  Layout.row,
                  Layout.center,
                  Layout.justifyContentBetween,
                ]}>
                <Text
                  style={[
                    Fonts.poppinSemiBold16,
                    {color: Colors.black_232C28},
                  ]}>
                  Stolen Vehicle
                </Text>
                {selectedProductData?.vehicle?.reported_stolen == false ? (
                  <View
                    style={[
                      Layout.row,
                      Layout.center,
                      Gutters.tinyVPadding,
                      Gutters.xTinyHPadding,
                      Gutters.tinyRadius,
                      {backgroundColor: Colors.lightGreen_DBF5EC},
                    ]}>
                    <Images.svg.TickRound.default
                      fill={Colors.primary}
                      width={24}
                      height={24}
                    />
                    <Text
                      style={[
                        Fonts.poppinSemiBold18,
                        Gutters.littleLMargin,
                        {color: Colors.primary},
                      ]}>
                      Passed
                    </Text>
                  </View>
                ) : (
                  <View
                    style={[
                      Layout.row,
                      Layout.center,
                      Gutters.tinyVPadding,
                      Gutters.xTinyHPadding,
                      Gutters.tinyRadius,
                      {backgroundColor: Colors.red_FFB1B1},
                    ]}>
                    <Images.svg.CrossRound.default
                      fill={Colors.red}
                      width={24}
                      height={24}
                    />
                    <Text
                      style={[
                        Fonts.poppinSemiBold18,
                        Gutters.littleLMargin,
                        {color: Colors.red},
                      ]}>
                      Failed
                    </Text>
                  </View>
                )}
              </View>
            </View>
            <View
              style={[
                Gutters.smallVPadding,
                Gutters.xTinyHPadding,
                Gutters.borderWidth,
                Gutters.tinyRadius,
                Gutters.xTinyTMargin,
              ]}>
              <View
                style={[
                  Layout.row,
                  Layout.center,
                  Layout.justifyContentBetween,
                ]}>
                <Text
                  style={[
                    Fonts.poppinSemiBold16,
                    {color: Colors.black_232C28},
                  ]}>
                  Damaged import
                </Text>
                {selectedProductData?.vehicle?.imported_damaged == false ? (
                  <View
                    style={[
                      Layout.row,
                      Layout.center,
                      Gutters.tinyVPadding,
                      Gutters.xTinyHPadding,
                      Gutters.tinyRadius,
                      {backgroundColor: Colors.lightGreen_DBF5EC},
                    ]}>
                    <Images.svg.TickRound.default
                      fill={Colors.primary}
                      width={24}
                      height={24}
                    />
                    <Text
                      style={[
                        Fonts.poppinSemiBold18,
                        Gutters.littleLMargin,
                        {color: Colors.primary},
                      ]}>
                      Passed
                    </Text>
                  </View>
                ) : (
                  <View
                    style={[
                      Layout.row,
                      Layout.center,
                      Gutters.tinyVPadding,
                      Gutters.xTinyHPadding,
                      Gutters.tinyRadius,
                      {backgroundColor: Colors.red_FFB1B1},
                    ]}>
                    <Images.svg.CrossRound.default
                      fill={Colors.red}
                      width={24}
                      height={24}
                    />
                    <Text
                      style={[
                        Fonts.poppinSemiBold18,
                        Gutters.littleLMargin,
                        {color: Colors.red},
                      ]}>
                      Failed
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </View>
        </View>

        <View
          style={[
            Layout.screenWidth,
            Layout.selfCenter,
            Gutters.tinyTMargin,
            Gutters.largeBMargin,
          ]}>
          <Text
            style={[
              Fonts.poppinSemiBold20,
              Gutters.tinyBMargin,
              {color: Colors.black_232C28},
            ]}>
            Seller
          </Text>
          <SellerAccount />
        </View>
      </ScrollView>
      {selectedProductData?.user?._id != user_data?._id ||
      selectedProductData?.status == 'sold' ? (
        <View
          style={[
            Layout.row,
            Layout.center,
            {
              height: 100,
              backgroundColor: Colors.black_232C28,
            },
          ]}>
          {/* <TouchableOpacity
            style={[
              Gutters.regularHPadding,
              Layout.center,
              Gutters.tinyRadius,
              Gutters.xTinyRMargin,
              Layout.row,
              {height: 50, backgroundColor: Colors.dark_gray_676C6A},
            ]}>
            <View style={[Gutters.littleRMargin, {opacity: 0.4}]}>
              <Images.svg.phone.default
                fill={Colors.white}
                height={23}
                width={23}
              />
            </View>
            <Text
              style={[
                Fonts.poppinSemiBold18,
                {fontWeight: '600', color: Colors.white, opacity: 0.4},
              ]}>
              Call
            </Text>
          </TouchableOpacity> */}
          <TouchableOpacity
            onPress={() => {
              if (token == null) {
                showUserAlert(navigation);
                return;
              }
              dispatch(setAllUserMessages([{}]));
              dispatch(allMessages([]));
              navigation.navigate('ChatDetail', {
                listing: selectedProductData,
                seller_id: selectedProductData?.user?._id,
                from_user:
                  selectedProductData?.user?._id != user_data?._id
                    ? selectedProductData?.user
                    : selectedProductData?.buyer,
              });
            }}
            style={[
              Gutters.smallHPadding,
              Layout.center,
              Gutters.tinyRadius,
              Layout.row,
              {
                height: 50,
                backgroundColor: Colors.white,
                width: sWidth(100) - 40,
              },
            ]}>
            <View style={[Gutters.littleRMargin, {opacity: 1}]}>
              <Images.svg.chatMessages.default
                // fill={Colors.black}
                height={25}
                width={25}
              />
            </View>
            <Text
              style={[Fonts.poppinSemiBold18, {color: Colors.black_232C28}]}>
              {selectedProductData?.user?._id != user_data?._id
                ? 'Message Seller'
                : 'Message Buyer'}
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <></>
      )}
    </View>
  );
};

export default SimpleProductComponent;
const styles = StyleSheet.create({
  subheading: {
    color: Colors.black_232C28,
    fontSize: 16,
    fontWeight: '500',
    // textTransform: 'capitalize',
  },
  description: {
    color: Colors.black_232C28,
    fontSize: 14,
    fontWeight: '400',
  },
});
