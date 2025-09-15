import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import React, {useEffect, useRef} from 'react';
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
import {allMessages, setAllUserMessages} from '../../../store/chats/chats';
import {sWidth} from '../../../utils/ScreenDimentions';

const PropertyProductComponent = () => {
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
        <BuyingDetailProperty />

        {
          // selectedProductData?.status == 'sold' &&
          // selectedProductData?.buyer?._id == user_data?._id
          //   ? null
          //   :
          selectedProductData?.make_an_offer && <MakeOffer />
        }

        {selectedProductData?.type === 'fixed_price' ? null : <BidHistory />}
        {selectedProductData?.listing_type != 'property' &&
          selectedProductData?.fixed_price_offer &&
          selectedProductData?.end_date && (
            <View
              style={[
                Layout.row,
                Layout.screenWidth,
                Layout.selfCenter,
                Layout.alignItemsCenter,
                Gutters.xTinyVMargin,
                Layout.justifyContentBetween,
              ]}>
              <View style={[Layout.row]}>
                <Images.svg.Clock.default />
                <Text
                  style={[
                    Gutters.littleLMargin,
                    Fonts.poppinMed14,
                    {color: Colors.black_232C28},
                  ]}>
                  Close Time:
                </Text>
              </View>
              <View
                style={[
                  Gutters.tinyLMargin,
                  Gutters.littleTMargin,

                  {marginTop: -1},
                ]}>
                <Text style={[Fonts.poppinMed14, {color: Colors.black_232C28}]}>
                  {!!selectedProductData?.end_date
                    ? ` ${moment(selectedProductData?.end_date).format(
                        'ddd, DD MMM hh:mm a',
                      )}`
                    : '-'}
                </Text>
              </View>
            </View>
          )}

        <ShippingAndPickup />

        <PropertyFeatures />
        <PropertyParking />

        <View
          style={[
            Layout.screenWidth,
            Layout.selfCenter,
            Gutters.tinyBMargin,
            Gutters.mediumTMargin,
          ]}>
          <Text style={[Fonts.poppinSemiBold22, Gutters.tinyBMargin]}>
            Details
          </Text>
          {
            !!selectedProductData?.property?.mobile_number &&
              renderItemDetails(
                'Mobile',
                selectedProductData?.property?.mobile_number,
              )
            // <View
            //   style={[
            //     Layout.row,
            //     Layout.justifyContentBetween,
            //     Gutters.xTinyVPadding,
            //     Gutters.tinyHPadding,
            //     {backgroundColor: Colors.light_grayF4F4F4},
            //   ]}>
            //   <Text style={[styles.subheading, {fontWeight: '600'}]}>
            //     Mobile
            //   </Text>
            //   <Text style={[styles.subheading]}>
            //     {selectedProductData?.property?.mobile_number}
            //   </Text>
            // </View>
          }
          {
            !!selectedProductData?.property?.home &&
              renderItemDetails('Home', selectedProductData?.property?.home)
            // <View
            //   style={[
            //     Layout.row,
            //     Layout.justifyContentBetween,
            //     Gutters.xTinyVPadding,
            //     Gutters.tinyHPadding,
            //   ]}>
            //   <Text style={[styles.subheading, {fontWeight: '600'}]}>Home</Text>
            //   <Text style={[styles.subheading]}>
            //     {selectedProductData?.property?.home ?? '-'}
            //   </Text>
            // </View>
          }
          {
            !!selectedProductData?.property?.best_contact_time &&
              renderItemDetails(
                'Best contact time',
                selectedProductData?.property?.best_contact_time,
              )
            // <View
            //   style={[
            //     Layout.row,
            //     Layout.justifyContentBetween,
            //     Gutters.xTinyVPadding,
            //     Gutters.tinyHPadding,
            //     {backgroundColor: Colors.light_grayF4F4F4},
            //   ]}>
            //   <Text style={[styles.subheading, {fontWeight: '600'}]}>
            //     Best contact time
            //   </Text>
            //   <Text style={[styles.subheading]}>
            //     {selectedProductData?.property?.best_contact_time}
            //   </Text>
            // </View>
          }
        </View>

        <View
          style={[
            Layout.screenWidth,
            Layout.selfCenter,
            Gutters.tinyBMargin,
            Gutters.smallTMargin,
          ]}>
          <Text style={[Fonts.poppinSemiBold16, Gutters.tinyBMargin]}>
            Are you a registered property agent?
          </Text>
          <View
            style={[Layout.row, Gutters.xTinyBMargin, Gutters.littleTMargin]}>
            <View
              style={{
                height: 25,
                width: 25,
                borderRadius: 25 / 2,
                borderWidth: 2,
                borderColor: !!selectedProductData?.property
                  ?.registered_property_agent
                  ? Colors.primary
                  : Colors.black_232C28,
                justifyContent: 'center',
                alignItems: 'center',
              }}>
              <View
                style={{
                  height: 15,
                  width: 15,
                  borderRadius: 15 / 2,
                  backgroundColor: !!selectedProductData?.property
                    ?.registered_property_agent
                    ? Colors.primary
                    : 'transparent',
                }}></View>
            </View>
            <Text
              style={[
                Fonts.poppinMed16,
                Gutters.tinyLMargin,
                Gutters.smallRMargin,
              ]}>
              Yes
            </Text>
            <View
              style={{
                height: 25,
                width: 25,
                borderRadius: 25 / 2,
                borderWidth: 2,
                borderColor: !selectedProductData?.property
                  ?.registered_property_agent
                  ? Colors.primary
                  : Colors.black_232C28,
                justifyContent: 'center',
                alignItems: 'center',
              }}>
              <View
                style={{
                  height: 15,
                  width: 15,
                  borderRadius: 15 / 2,
                  backgroundColor: !selectedProductData?.property
                    ?.registered_property_agent
                    ? Colors.primary
                    : 'transparent',
                }}></View>
            </View>
            <Text
              style={[
                Fonts.poppinMed16,
                Gutters.tinyLMargin,
                Gutters.smallRMargin,
              ]}>
              No
            </Text>
          </View>
          {
            !!selectedProductData?.property?.agent_name &&
              renderItemDetails(
                'Agent name',
                selectedProductData?.property?.agent_name,
              )
            // <View
            //   style={[
            //     Layout.row,
            //     Layout.justifyContentBetween,
            //     Gutters.xTinyVPadding,
            //     Gutters.tinyHPadding,
            //     {backgroundColor: Colors.light_grayF4F4F4},
            //   ]}>
            //   <Text style={[styles.subheading, {fontWeight: '600'}]}>
            //     Agent name
            //   </Text>
            //   <Text style={[styles.subheading]}>
            //     {selectedProductData?.property?.agent_name ?? '-'}
            //   </Text>
            // </View>
          }
          {
            !!selectedProductData?.property?.agency_name &&
              renderItemDetails(
                'Agency name',
                selectedProductData?.property?.agency_name,
              )
            // <View
            //   style={[
            //     Layout.row,
            //     Layout.justifyContentBetween,
            //     Gutters.xTinyVPadding,
            //     Gutters.tinyHPadding,
            //   ]}>
            //   <Text style={[styles.subheading, {fontWeight: '600'}]}>
            //     Agency name
            //   </Text>
            //   <Text style={[styles.subheading]}>
            //     {selectedProductData?.property?.agency_name ?? '-'}
            //   </Text>
            // </View>
          }
        </View>

        <View
          style={[
            Layout.fullWidth,
            Gutters.borderBWidth,
            Gutters.borderTWidth,
            Gutters.mediumVPadding,
            Gutters.xTinyTMargin,
            {borderColor: Colors.gray_C9C9C9},
          ]}>
          <View style={[Layout.screenWidth, Layout.selfCenter]}>
            <Text
              style={[
                Fonts.poppinSemiBold22,
                Gutters.tinyBMargin,
                {color: Colors.black_232C28},
              ]}>
              Property description
            </Text>
            <View>
              {renderItemDetails(
                'Pets Ok',
                selectedProductData?.property?.pets_ok,
              )}
              {/* <View
                style={[
                  Layout.row,
                  Layout.justifyContentBetween,
                  Gutters.xTinyVPadding,
                  Gutters.tinyHPadding,
                  {backgroundColor: Colors.light_grayF4F4F4},
                ]}>
                <View style={[{width: '80%'}]}>
                  <Text
                    style={[
                      styles.subheading,
                      ,
                      {fontWeight: '600'},
                      {
                        alignSelf: 'flex-start',
                      },
                    ]}>
                    Pets Ok
                  </Text>
                </View>
                <Text
                  style={[
                    styles.subheading,
                    {
                      width: '20%',
                      alignItems: 'center',
                      justifyContent: 'center',
                      textAlign: 'right',
                    },
                  ]}>
                  {selectedProductData?.property?.pets_ok ?? '-'}
                </Text>
              </View> */}
              {renderItemDetails(
                'Smokers Ok',
                selectedProductData?.property?.smokers_ok,
              )}
              {/* <View
                style={[
                  Layout.row,
                  Layout.justifyContentBetween,
                  Layout.alignItemsCenter,

                  Gutters.xTinyVPadding,
                  Gutters.tinyHPadding,
                ]}>
                <View style={[{width: '30%'}]}>
                  <Text
                    style={[
                      styles.subheading,
                      ,
                      {fontWeight: '600'},
                      {
                        alignSelf: 'flex-start',
                      },
                    ]}>
                    Smokers Ok
                  </Text>
                </View>
                <Text
                  style={[
                    styles.subheading,
                    {
                      width: '60%',
                      alignItems: 'center',
                      justifyContent: 'center',
                      textAlign: 'right',
                    },
                  ]}>
                  {selectedProductData?.property?.smokers_ok ?? '-'}
                </Text>
              </View> */}
              {
                !!selectedProductData?.property?.furnishings_n_whiteware &&
                  renderItemDetails(
                    'Furnishings & whiteware',
                    selectedProductData?.property?.furnishings_n_whiteware,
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
                //     <Text style={[styles.subheading, {fontWeight: '600'}]}>
                //       Furnishings & whiteware
                //     </Text>
                //   </View>
                //   <View
                //     style={[
                //       Layout.row,
                //       Layout.justifyContentBetween,
                //       Gutters.xTinyVPadding,
                //       Gutters.tinyHPadding,
                //     ]}>
                //     <Text style={[styles.subheading]}>
                //       {selectedProductData?.property?.furnishings_n_whiteware ??
                //         '-'}
                //     </Text>
                //   </View>
                // </View>
              }
              {
                !!selectedProductData?.property?.amenities_in_area &&
                  renderItemDetails(
                    'Amenities in this area',
                    selectedProductData?.property?.amenities_in_area,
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
                //     <Text style={[styles.subheading, {fontWeight: '600'}]}>
                //       Amenities in this area
                //     </Text>
                //   </View>
                //   <View
                //     style={[
                //       Layout.row,
                //       Layout.justifyContentBetween,
                //       Gutters.xTinyVPadding,
                //       Gutters.tinyHPadding,
                //     ]}>
                //     <Text style={[styles.subheading]}>
                //       {selectedProductData?.property?.amenities_in_area ?? '-'}
                //     </Text>
                //   </View>
                // </View>
              }
              {
                !!selectedProductData?.property?.ideal_tenants &&
                  renderItemDetails(
                    'Your ideal tenants',
                    selectedProductData?.property?.ideal_tenants,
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
                //     <Text style={[styles.subheading, {fontWeight: '600'}]}>
                //       Your ideal tenants
                //     </Text>
                //   </View>
                //   <View
                //     style={[
                //       Layout.row,
                //       Layout.justifyContentBetween,
                //       Gutters.xTinyVPadding,
                //       Gutters.tinyHPadding,
                //     ]}>
                //     <Text style={[styles.subheading]}>
                //       {selectedProductData?.property?.ideal_tenants ?? '-'}
                //     </Text>
                //   </View>
                // </View>
              }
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
      {selectedProductData?.user?._id != user_data?._id && (
        <View
          style={[
            Layout.row,
            Layout.center,
            {height: 100, backgroundColor: Colors.black_232C28},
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
                  selectedProductData?.buyer ?? selectedProductData?.user,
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
              Message Seller
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

export default PropertyProductComponent;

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
