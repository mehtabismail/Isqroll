import {View, Text, StyleSheet} from 'react-native';
import React, {useEffect, useRef} from 'react';
import {useTheme} from '../../../hooks';
import {dropdownCondition, product_details} from '../../../utils/dummyData';
import {Colors} from '../../../theme/Variables';
import {useSelector} from 'react-redux';
import {useNavigation} from '@react-navigation/native';

const Detail = () => {
  const {Layout, Fonts, Gutters, Images} = useTheme();

  const selectedProductData = useSelector(
    (state: any) => state?.list?.selectedProductData,
  );
  const navigation = useNavigation();
  const previouColorRenderGray = useRef(false);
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
    <View style={[Layout.screenWidth, Layout.selfCenter, Gutters.tinyVMargin]}>
      <Text style={[Fonts.poppinSemiBold22, Gutters.tinyBMargin]}>Details</Text>
      {
        !!selectedProductData.make &&
          renderItemDetails('Make', selectedProductData.make)
        // <View
        //   style={[
        //     Layout.row,
        //     Layout.justifyContentBetween,
        //     Gutters.xTinyVPadding,
        //     Gutters.tinyHPadding,
        //   ]}>
        //   <Text style={[styles.subheading]}>Make</Text>
        //   <Text style={[styles.subheading]}>
        //     {selectedProductData.make ?? '-'}
        //   </Text>
        // </View>
      }
      {
        !!selectedProductData?.model &&
          renderItemDetails('Model', selectedProductData?.model)
        // <View
        //   style={[
        //     Layout.row,
        //     Layout.justifyContentBetween,
        //     Gutters.xTinyVPadding,
        //     Gutters.tinyHPadding,
        //     {backgroundColor: Colors.light_grayF4F4F4},
        //   ]}>
        //   <Text style={[styles.subheading]}>Model</Text>
        //   <Text style={[styles.subheading]}>
        //     {selectedProductData?.model ?? '-'}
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
        ]}>
        <Text style={[styles.subheading]}>Condition</Text>
        <Text style={[styles.subheading]}>
          {selectedProductData?.condition}
        </Text>
      </View> */}
      {renderItemDetails('Description', selectedProductData.description, true)}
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
      <Text style={[styles.description, Gutters.tinyVMargin]}>
        {selectedProductData.description}
      </Text> */}
    </View>
  );
};

export default Detail;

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
