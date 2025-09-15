import {View, Text, TouchableOpacity} from 'react-native';
import React from 'react';
import {useTheme} from '../../../hooks';
import moment from 'moment';
import {product_details} from '../../../utils/dummyData';
import {useDispatch, useSelector} from 'react-redux';
import {buyingType} from '../../../store/productDetail/ProductDetailSlice';
import {formatNumberFloat, showUserAlert} from '../../../utils/helpers';
import {RootState} from '../../../store/store';
import {sWidth} from '../../../utils/ScreenDimentions';
import {useNavigation} from '@react-navigation/native';

const BidAndBuyDetail = () => {
  const {Layout, Colors, Fonts, Gutters, Images} = useTheme();

  const dispatch = useDispatch();
  const navigation = useNavigation();

  const selectedProductData = useSelector(
    (state: any) => state?.list?.selectedProductData,
  );
  const token = useSelector((state: RootState) => state?.auth?.token);

  const currentTime = moment();
  const targetTime = moment(selectedProductData?.end_date);

  const timeDifference = moment.duration(targetTime.diff(currentTime));

  // Format the time difference
  const days = Math.floor(timeDifference.asDays());
  const hours = timeDifference.hours();
  const minutes = timeDifference.minutes();

  // const {token} = useSelector(state => state?.auth);

  return (
    <View
      style={[
        Layout.screenWidth,
        Layout.selfCenter,
        Gutters.tinyTMargin,
        Gutters.xTinyBMargin,
      ]}>
      <View
        style={[
          Gutters.smallBPadding,
          Gutters.borderBWidth,
          {borderBlockColor: Colors.gray_C9C9C9},
        ]}>
        <Text
          style={[
            Fonts.poppinSemiBold20,
            {fontWeight: '600', fontSize: 20, color: Colors.black_232C28},
          ]}>
          {selectedProductData?.title}
        </Text>
      </View>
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
                {color: Colors.dark_gray_676C6A},
              ]}>
              Close Time
            </Text>
          </View>
          {!!selectedProductData?.end_date ? (
            <View>
              <Text
                style={[
                  Fonts.poppinMed14,
                  {color: Colors.black_232C28, fontWeight: '400'},
                ]}>
                {moment(selectedProductData?.end_date).format(
                  'dddd Do MMMM, h:mma',
                )}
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
          ) : (
            <Text
              style={[
                Fonts.poppinMed14,
                {color: Colors.black_232C28, fontWeight: '400'},
              ]}>
              {'-'}
            </Text>
          )}
        </View>
      )}
      {selectedProductData?.type === 'auction' && (
        <View
          style={[
            Layout.fullWidth,
            Gutters.borderWidth,
            Gutters.littleRadius,
            Layout.row,
            {
              height: 65,
              backgroundColor: Colors.light_grayF4F4F4,
              borderColor: Colors.gray_C9C9C9,
            },
          ]}>
          <View
            style={[
              Layout.halfWidth,
              Layout.fullHeight,
              Gutters.borderRWidth,
              Layout.center,
              {borderRightColor: Colors.gray_C9C9C9},
            ]}>
            <Text style={[Fonts.poppinMed12, {color: Colors.dark_gray_676C6A}]}>
              Current Bid
            </Text>
            <Text
              style={[Fonts.poppinMed14, {color: Colors.black, marginTop: 2}]}>
              {t('common:nz') +
                ' ' +
                formatNumberFloat(
                  selectedProductData?.auction_data?.current_bid,
                )}
            </Text>
          </View>
          <View style={[Layout.halfWidth, Layout.fullHeight, Layout.center]}>
            <Text style={[Fonts.poppinMed12, {color: Colors.dark_gray_676C6A}]}>
              Active Bids
            </Text>
            <Text
              style={[Fonts.poppinMed14, {color: Colors.black, marginTop: 2}]}>
              {selectedProductData?.auction_data?.bids_count}
            </Text>
          </View>
        </View>
      )}
      {selectedProductData?.status != 'sold' && (
        <View style={[Layout.center, Gutters.xTinyVMargin]}>
          <Text
            style={[
              Fonts.poppinMed18,
              {
                fontWeight:
                  selectedProductData?.type === 'fixed_price' ? 800 : 500,
              },
            ]}>
            {selectedProductData?.type === 'fixed_price'
              ? // ? 'Fixed Price Offer'
                t('common:nz') +
                ' ' +
                formatNumberFloat(selectedProductData?.fixed_price_offer)
              : 'Starting Price:'}
          </Text>

          {selectedProductData?.type === 'fixed_price' ? null : (
            <Text style={[Fonts.poppinMed18, {fontWeight: '800'}]}>
              {t('common:nz') +
                ' ' +
                formatNumberFloat(selectedProductData?.start_price)}
            </Text>
          )}
        </View>
      )}
      {selectedProductData?.type === 'auction' &&
        selectedProductData?.status != 'sold' && (
          <View>
            <TouchableOpacity
              onPress={() => {
                if (token == null) {
                  showUserAlert(navigation);
                  return;
                }
                dispatch(buyingType('bidding'));
              }}
              style={[
                Layout.center,
                Layout.fullWidth,
                Gutters.tinyRadius,
                {height: 60, backgroundColor: Colors.black_232C28},
              ]}>
              <Text
                style={[
                  Fonts.poppinSemiBold18,
                  {fontWeight: '600', color: Colors.white},
                ]}>
                Place a Bid
              </Text>
            </TouchableOpacity>
            {!!selectedProductData?.buy_now_price && (
              <TouchableOpacity
                onPress={() => {
                  if (token == null) {
                    showUserAlert(navigation);
                    return;
                  }
                  dispatch(buyingType('buying'));
                }}
                style={[
                  Layout.center,
                  Layout.fullWidth,
                  Gutters.tinyRadius,
                  Gutters.tinyTMargin,
                  {height: 60, backgroundColor: Colors.primary},
                ]}>
                <Text
                  style={[
                    Fonts.poppinSemiBold18,

                    {fontWeight: '600', color: Colors.white},
                  ]}>
                  Buy for
                  {` ${t('common:nz')} ${
                    selectedProductData?.buy_now_price || 0
                  }`}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

      {selectedProductData?.type === 'fixed_price' ? (
        selectedProductData?.status == 'sold' ? null : (
          <View style={[Gutters.xTinyVMargin]}>
            <TouchableOpacity
              onPress={() => {
                if (token == null) {
                  showUserAlert(navigation);
                  return;
                }
                dispatch(buyingType('buying'));
              }}
              style={[
                Layout.center,
                Layout.fullWidth,
                Gutters.tinyRadius,
                {height: 60, backgroundColor: Colors.primary},
              ]}>
              <Text
                style={[
                  Fonts.poppinMed16,
                  {fontWeight: '600', color: Colors.white},
                ]}>
                Buy Now
                {/* Buy for {t('common:nz')}{' '} */}
              </Text>
            </TouchableOpacity>
            {/* {selectedProductData?.make_an_offer ? (
              <View
                style={[
                  Layout.row,
                  Gutters.smallTMargin,
                  Layout.justifyContentBetween,
                  Layout.alignItemsCenter,
                ]}>
                <Text
                  style={[
                    Fonts.poppinMed14,
                    {
                      color: Colors.dark_gray_676C6A,
                      width: sWidth(50),
                    },
                  ]}>
                  The seller is open to offers on this listing
                </Text>
                <TouchableOpacity
                  style={[
                    Layout.center,
                    {backgroundColor: Colors.gray_C9C9C9, borderRadius: 6},
                  ]}
                  onPress={() => {
                    dispatch(buyingType('offer'));
                  }}>
                  <Text
                    style={[
                      Gutters.smallMargin,
                      Fonts.poppinMed16,
                      {color: Colors.white},
                    ]}>
                    Make an offer
                  </Text>
                </TouchableOpacity>
              </View>
            ) : null} */}
          </View>
        )
      ) : null}
    </View>
  );
};

export default BidAndBuyDetail;
