import {View, Text, TouchableOpacity, StyleSheet, Linking} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
import moment from 'moment';
import {showUserAlert} from '../../../utils/helpers';
import {buyingType} from '../../../store/productDetail/ProductDetailSlice';
import {useTheme} from '../../../hooks';
import {useDispatch, useSelector} from 'react-redux';
import {RootState} from '../../../store/store';
import {Colors} from '../../../theme/Variables';
import {useNavigation} from '@react-navigation/native';

const BuyingDetailProperty = () => {
  const {Layout, Colors, Fonts, Gutters, Images} = useTheme();

  const [showContact, setShowContact] = useState(false);

  const dispatch = useDispatch();

  const selectedProductData = useSelector(
    (state: any) => state?.list?.selectedProductData,
  );
  const token = useSelector((state: RootState) => state?.auth?.token);
  const navigation = useNavigation();
  const previouColorRenderGray = useRef(false);
  const currentTime = moment();
  const targetTime = moment(selectedProductData?.end_date);

  const timeDifference = moment.duration(targetTime.diff(currentTime));

  // Format the time difference
  const days = Math.floor(timeDifference.asDays());
  const hours = timeDifference.hours();
  const minutes = timeDifference.minutes();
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
            Layout.alignItemsCenter,

            Gutters.xTinyVPadding,
            Gutters.tinyHPadding,
          ]}>
          <View style={[{width: '36%'}]}>
            <Text
              style={[
                styles.subheading,
                {
                  alignSelf: 'flex-start',
                },
                {fontWeight: '600'},
              ]}>
              {title}
            </Text>
          </View>
          <TouchableOpacity
            style={{width: '60%'}}
            onPress={() => {
              Linking.openURL(value);
            }}>
            <Text
              numberOfLines={value ? 2 : 1}
              style={[
                styles.subheading,
                {
                  // width: '60%',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'right',
                  color: 'blue',
                  textDecorationLine: 'underline',
                },
              ]}>
              {value ?? '-'}
            </Text>
          </TouchableOpacity>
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
          <View style={[{width: '36%'}]}>
            <Text
              style={[
                styles.subheading,
                {
                  alignSelf: 'flex-start',
                },
                {fontWeight: '600'},
              ]}>
              {title}
            </Text>
          </View>
          <TouchableOpacity
            style={{width: '60%'}}
            onPress={() => {
              Linking.openURL(value);
            }}>
            <Text
              numberOfLines={value ? 2 : 1}
              style={[
                styles.subheading,
                {
                  // width: '60%',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'right',
                  color: 'blue',
                  textDecorationLine: 'underline',
                },
              ]}>
              {value ?? '-'}
            </Text>
          </TouchableOpacity>
        </View>
      );
    }
  };

  return (
    <View style={[Layout.screenWidth, Layout.selfCenter, Gutters.tinyTMargin]}>
      <View
        style={[
          Gutters.smallBPadding,
          selectedProductData?.type == 'auction' && Gutters.borderBWidth,
          {borderBlockColor: Colors.gray_C9C9C9},
        ]}>
        <Text
          style={[
            Fonts.poppinSemiBold20,
            {fontWeight: '600', fontSize: 20, color: Colors.black_232C28},
          ]}>
          {selectedProductData?.title}
        </Text>
        {selectedProductData?.property?.agent_name && (
          <Text style={[styles.subheading]}>
            {selectedProductData?.property?.agent_name ?? '-'}
          </Text>
        )}
      </View>
      {selectedProductData?.status == 'sold' ? null : (
        <View style={[Layout.center, Gutters.xTinyTMargin]}>
          <Text style={[Fonts.poppinSemiBold14]}>
            {selectedProductData?.property?.for_sale
              ? 'Asking Price:'
              : 'Rental Price:'}
          </Text>
          {!!selectedProductData?.fixed_price_offer && (
            <Text style={[Fonts.poppinSemiBold20]}>
              {t('common:nz') + ' ' + selectedProductData?.fixed_price_offer}
            </Text>
          )}
        </View>
      )}
      {selectedProductData?.status == 'sold' ? null : (
        <View style={[Gutters.xTinyVMargin]}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              if (token == null) {
                showUserAlert(navigation);
                return;
              }
              selectedProductData?.show_phone && setShowContact(!showContact);
            }}
            style={[
              Layout.row,
              Layout.center,
              Layout.fullWidth,
              Gutters.tinyRadius,
              {height: 60, backgroundColor: Colors.primary},
            ]}>
            <View style={[Gutters.littleRMargin]}>
              <Images.svg.phone.default
                fill={Colors.white}
                height={23}
                width={23}
              />
            </View>
            <Text
              style={[
                Fonts.poppinMed16,
                {fontWeight: '600', color: Colors.white},
              ]}>
              {!!showContact
                ? selectedProductData?.property?.mobile_number
                : 'Contact Details'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {!!selectedProductData?.end_date && (
        <View
          style={[
            Layout.row,
            Layout.justifyContentBetween,
            Layout.alignItemsCenter,
            Gutters.xTinyVMargin,
          ]}>
          <View style={[Layout.row, Layout.alignItemsCenter]}>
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
            {selectedProductData?.status !== 'sold' && (
              <Text
                style={[
                  Layout.selfEnd,
                  Fonts.poppinMed12,
                  Gutters.littleTMargin,
                  {color: Colors.black_232C28, fontWeight: '400'},
                ]}>
                {days}
                {days <= 1 ? ' day' : ' days'}, {hours}
                {hours <= 1 ? ' hour' : ' hours'} and {minutes}
                {minutes <= 1 ? ' minute' : ' minutes'}
              </Text>
            )}
          </View>
        </View>
      )}

      <View style={[Gutters.tinyVMargin]}>
        <Text style={[Fonts.poppinSemiBold22, Gutters.tinyBMargin]}>
          Property Information
        </Text>
        {
          !!selectedProductData?.property?.youtube_video_url &&
            renderItemDetails(
              'Youtube Video',
              selectedProductData?.property?.youtube_video_url,
            )
          // <View
          //   style={[
          //     Layout.row,
          //     Layout.justifyContentBetween,
          //     Gutters.xTinyVPadding,
          //     Gutters.tinyHPadding,
          //     {backgroundColor: Colors.light_grayF4F4F4},
          //   ]}>
          //   <View style={[{width: '36%'}]}>
          //     <Text
          //       style={[
          //         styles.subheading,
          //         {
          //           alignSelf: 'flex-start',
          //         },
          //         {fontWeight: '600'},
          //       ]}>
          //       Youtube Video
          //     </Text>
          //   </View>
          //   <TouchableOpacity
          //     style={{width: '60%'}}
          //     onPress={() => {
          //       Linking.openURL(
          //         selectedProductData?.property?.youtube_video_url,
          //       );
          //     }}>
          //     <Text
          //       numberOfLines={
          //         selectedProductData?.property?.youtube_video_url ? 2 : 1
          //       }
          //       style={[
          //         styles.subheading,
          //         {
          //           // width: '60%',
          //           alignItems: 'center',
          //           justifyContent: 'center',
          //           textAlign: 'right',
          //           color: 'blue',
          //           textDecorationLine: 'underline',
          //         },
          //       ]}>
          //       {selectedProductData?.property?.youtube_video_url ?? '-'}
          //     </Text>
          //   </TouchableOpacity>
          // </View>
        }
        {
          !!selectedProductData?.property?.three_d_tour_url &&
            renderItemDetails(
              '3D tour URL',
              selectedProductData?.property?.three_d_tour_url,
            )
          // <View
          //   style={[
          //     Layout.row,
          //     Layout.justifyContentBetween,
          //     Layout.alignItemsCenter,

          //     Gutters.xTinyVPadding,
          //     Gutters.tinyHPadding,
          //   ]}>
          //   <View style={[{width: '36%'}]}>
          //     <Text
          //       style={[
          //         styles.subheading,
          //         {
          //           alignSelf: 'flex-start',
          //         },
          //         {fontWeight: '600'},
          //       ]}>
          //       3D tour URL
          //     </Text>
          //   </View>
          //   <TouchableOpacity
          //     style={{width: '60%'}}
          //     onPress={() => {
          //       Linking.openURL(
          //         selectedProductData?.property?.three_d_tour_url,
          //       );
          //     }}>
          //     <Text
          //       numberOfLines={
          //         selectedProductData?.property?.three_d_tour_url ? 2 : 1
          //       }
          //       style={[
          //         styles.subheading,
          //         {
          //           // width: '60%',
          //           alignItems: 'center',
          //           justifyContent: 'center',
          //           textAlign: 'right',
          //           color: 'blue',
          //           textDecorationLine: 'underline',
          //         },
          //       ]}>
          //       {selectedProductData?.property?.three_d_tour_url ?? '-'}
          //     </Text>
          //   </TouchableOpacity>
          // </View>
        }
        {
          !!selectedProductData?.description &&
            renderItemDetails(
              'About this property',
              selectedProductData?.description,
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
          //       About this property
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
          //       {selectedProductData?.description}
          //     </Text>
          //   </View>
          // </View>
        }

        {/* <View
          style={[
            Layout.row,
            Layout.justifyContentBetween,
            Gutters.xTinyVPadding,
            Gutters.tinyHPadding,
            {backgroundColor: Colors.light_grayF4F4F4},
          ]}>
          <View style={[{width: '45%'}]}>
            <Text
              style={[
                styles.subheading,
                {
                  alignSelf: 'flex-start',
                },
                {fontWeight: '600'},
              ]}>
              Date available
            </Text>
          </View>
          <Text
            style={[
              styles.subheading,
              {
                width: '55%',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'right',
              },
            ]}>
            {selectedProductData?.property?.date_available
              ? moment(selectedProductData?.property?.date_available).format(
                  'DD/MM/YYYY',
                )
              : '-'}
          </Text>
        </View> */}
        {/* <View
          style={[
            Layout.row,
            Layout.justifyContentBetween,
            Layout.alignItemsCenter,

            Gutters.xTinyVPadding,
            Gutters.tinyHPadding,
          ]}>
          <View style={[{width: '45%'}]}>
            <Text
              style={[
                styles.subheading,
                {
                  alignSelf: 'flex-start',
                },
                {fontWeight: '600'},
              ]}>
              Listing duration
            </Text>
          </View>
          <Text
            style={[
              styles.subheading,
              {
                width: '55%',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'right',
              },
            ]}>
            {selectedProductData?.property?.listing_duration ?? '-'}
          </Text>
        </View> */}
      </View>
    </View>
  );
};

export default BuyingDetailProperty;

const styles = StyleSheet.create({
  subheading: {color: Colors.black_232C28, fontSize: 16, fontWeight: '500'},
  description: {
    color: Colors.black_232C28,
    fontSize: 14,
    fontWeight: '400',
  },
});
