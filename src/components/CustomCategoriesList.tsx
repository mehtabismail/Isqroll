import React, {useCallback, useState} from 'react';
import {FlatList, StyleSheet, Text, TouchableOpacity, View} from 'react-native';

import {FlashList} from '@shopify/flash-list';

import FastImage from 'react-native-fast-image';
import {SvgUri} from 'react-native-svg';
import {useDispatch} from 'react-redux';
import {useTheme} from '../hooks';
import {
  setSearchCatagories,
  setSearchSubCatagory,
} from '../store/home/ListingSlice';
import {Colors} from '../theme/Variables';
import {
  getPlaceHolderProduct,
  getStaticImage,
  getURLPhoto,
} from '../utils/helpers';
import {useNavigation} from '@react-navigation/native';
import {
  clearCategoryList,
  subCategoryList,
} from '../store/catagories/Catagories';
import {RootState} from '../store/store';
import {TextSemiBold} from '.';
import {screenWidth, sHight} from '../utils/ScreenDimentions';

const CategoriesList = ({
  categories_list_data,
  isCatagories,
  isSubCategory,
  selectedCat,
  props,
}: any) => {
  const {Colors, Layout, Images, Gutters, Fonts} = useTheme();
  const [subCategoriesList, setSubCategoriesList] = useState<any>([]);

  const dispatch = useDispatch();
  const navigation = useNavigation();
  const [slectedCategory, setSlectedCategory] = useState(selectedCat || {});

  const RenderItemCategories = ({item, index}: any) => {
    return (
      <View
        key={index}
        style={[
          Gutters.tinyRMargin,
          {
            width: isCatagories ? screenWidth * 0.28 : 'auto',
            alignItems: 'flex-end',
          },
        ]}>
        <TouchableOpacity
          onPress={() => {
            // dispatch(setSearchCatagories(item?._id));
            setSlectedCategory(item);

            if (!isCatagories) {
              navigation.navigate('Catagories' as never, {selectedCat: item});
            }
          }}
          activeOpacity={0.8}
          style={[
            styles.box,
            Gutters.smallPadding,
            Layout.center,
            {
              height: isCatagories ? screenWidth * 0.28 : screenWidth * 0.22,
              width: isCatagories ? screenWidth * 0.28 : screenWidth * 0.22,
              borderRadius: 5,
              backgroundColor: Colors.primary,
            },
          ]}>
          <View
            style={[
              Layout.center,
              {
                height: isCatagories ? screenWidth * 0.26 : screenWidth * 0.2,
                width: isCatagories ? screenWidth * 0.26 : screenWidth * 0.2,
                borderRadius: 5,
                backgroundColor:
                  slectedCategory?._id === item?._id && isCatagories
                    ? Colors.primary
                    : Colors.white,
              },
            ]}>
            {item?.image?.name?.endsWith('.png') ||
            item?.image?.name?.endsWith('.jpg') ||
            item?.image?.name?.endsWith('.jpag') ? (
              <FastImage
                source={
                  item?.image?.name
                    ? {
                        uri: getURLPhoto(item?.image?.name),
                      }
                    : getPlaceHolderProduct()
                }
                style={[styles.image]}
                resizeMode="contain"
              />
            ) : item?.image?.name?.endsWith('.svg') ? (
              <SvgUri
                width="70%"
                height="70%"
                uri={`${getURLPhoto(item?.image?.name)}`}
                // style={[styles.image]}
              />
            ) : (
              <FastImage
                source={getPlaceHolderProduct()}
                style={[styles.image]}
                resizeMode="contain"
              />
            )}
          </View>
        </TouchableOpacity>
        <View
          style={[
            Layout.alignItemsCenter,
            // Layout.center,
            Gutters.littleTMargin,
            {
              width: isCatagories ? '100%' : screenWidth * 0.22,
              marginBottom: 20,
              alignSelf: 'center',
            },
          ]}>
          <Text
            numberOfLines={isCatagories ? undefined : 1}
            style={[
              isCatagories ? Fonts.poppinMed14 : Fonts.poppinMed15,
              Layout.alignSelfCenter,
              {textAlign: 'center'},
            ]}>
            {item?.name}
          </Text>
        </View>
      </View>
    );
  };

  const RenderSubCategory = ({item}) => {
    return (
      <TouchableOpacity
        onPress={() => {
          if (isCatagories) {
            dispatch(setSearchSubCatagory(item?._id));
            navigation.navigate('IBuy' as never);
          }
        }}
        style={[Layout.row, Layout.alignItemsCenter, Gutters.tinyTMargin]}>
        <View style={[Layout.invertedX]}>
          <Images.svg.GoBack.default
            stroke={Colors.black_232C28}
            height={16}
            width={16}
          />
        </View>
        <Text style={[Fonts.poppinMed16, Gutters.littleLMargin]}>
          {item?.name}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[Layout.fill]}>
      {categories_list_data?.length > 0 && (
        <View style={[Layout.center]}>
          <FlatList
            {...props}
            showsHorizontalScrollIndicator={false}
            data={categories_list_data}
            renderItem={RenderItemCategories as any}
            // estimatedItemSize={20}
            style={{maxHeight: sHight(45)}}
          />
        </View>
      )}
      {isCatagories && (
        <>
          {slectedCategory?._id && (
            <FlatList
              showsHorizontalScrollIndicator={false}
              data={slectedCategory?.sub_categories}
              renderItem={RenderSubCategory as any}
              // estimatedItemSize={20}
            />
          )}
          <View style={{height: sHight(10)}}></View>
        </>
      )}
    </View>
  );
};

export default CategoriesList;

const styles = StyleSheet.create({
  box: {
    backgroundColor: Colors.primary,
  },
  image: {
    height: '70%',
    width: '70%',
  },
});
