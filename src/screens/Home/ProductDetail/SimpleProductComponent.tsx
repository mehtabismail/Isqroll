import {View, Text, ScrollView, TouchableOpacity} from 'react-native';
import React, {useEffect} from 'react';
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
import {showUserAlert} from '../../../utils/helpers';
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

  const getData = async () => {
    await getSelectedProductData({
      product_id: selected_product?._id,
    });
  };
  useEffect(() => {
    getData();
  }, [selected_product]);

  return (
    <View style={[Layout.fill]}>
      <ScrollView style={[Layout.fill]}>
        <BidAndBuyDetail />

        {
          // selectedProductData?.status !== 'sold' &&
          //   selectedProductData?.user?._id != user_data?._id &&
          selectedProductData?.make_an_offer &&
            selectedProductData?.status != 'sold' && <MakeOffer />
        }
        {selectedProductData?.type === 'auction' &&
          selectedProductData?.status == 'sold' &&
          selectedProductData?.buyer?._id === user_data?._id && (
            <AuctionWinnerDialog />
          )}
        {selectedProductData?.type === 'auction' && <BidHistory />}
        <Detail />
        <ShippingAndPickup />
        <PaymentOption />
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
                  selectedProductData?.user?._id != user_data?._id
                    ? selectedProductData?.user
                    : selectedProductData?.buyer,
              });
            }}
            style={[
              Gutters.smallHPadding,
              Layout.center,
              Gutters.tinyRadius,
              Gutters.xTinyRMargin,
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
