import i18next from 'i18next';
import React from 'react';
import {ScrollView, TouchableOpacity, View} from 'react-native';
import {TextSemiBold} from '../../components';
import {useTheme} from '../../hooks';
import {FixedPriceOfferFilters} from '../../utils/dummyData';
import {useSelector} from 'react-redux';

type Props = {
  selected: number;
  setSelected: CallableFunction;
  setShowBottomSheet: CallableFunction;
};

const Filters = ({selected, setShowBottomSheet, setSelected}: Props) => {
  const {Colors, Fonts, Gutters, Images, Layout} = useTheme();

  const listFilters = useSelector((state: any) => state?.list?.listFilters);
  const showFilter = key => {
    let v = listFilters?.some(item => item.key === key);
    return v;
  };

  return (
    <View style={[Gutters.xTinyVMargin, {marginRight: '3%', marginLeft: '3%'}]}>
      <View
        style={[
          i18next.language !== 'en' ? Layout.row : Layout.rowReverse,
          Layout.alignItemsCenter,
          Layout.justifyContentBetween,
          Layout.fullWidth,
        ]}>
        <ScrollView showsHorizontalScrollIndicator={false} horizontal>
          {FixedPriceOfferFilters?.map((item, index) => {
            const {title} = item;
            // console.log(
            //   '>>>showFilter(item?.key) ',
            //   item,
            //   showFilter(item?.key),
            // );

            if (showFilter(item?.key)) {
              return (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => {
                    setSelected(item?.key), setShowBottomSheet(true);
                  }}
                  key={index}
                  style={[
                    Layout.center,
                    index !== 0 && Gutters.tinyLMargin,
                    Gutters.xxtinyHPadding,
                    {
                      borderRadius: 4,
                      paddingVertical: 4,
                      borderWidth: 1,
                      borderColor: Colors.green_06975E,
                      backgroundColor:
                        selected === index
                          ? Colors.green_06975E
                          : Colors.lightGreen_DBF5EC,
                    },
                  ]}>
                  <TextSemiBold
                    text={title}
                    textStyle={[
                      Fonts.poppinSemiBold16,
                      {
                        color:
                          selected === index
                            ? Colors.white
                            : Colors.green_06975E,
                      },
                    ]}
                  />
                </TouchableOpacity>
              );
            } else {
              null;
            }
          })}
        </ScrollView>
      </View>
    </View>
  );
};

export default Filters;
