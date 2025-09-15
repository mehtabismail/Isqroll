import React, {memo} from 'react';
import {View} from 'react-native';
import {
  CustomRadioButton,
  TextRegular,
  TextSemiBold,
} from '../../../components';
import {useTheme} from '../../../hooks';
import {AuctionSale} from '../../../utils/dummyData';

type Props = {
  selected: number;
  setSelected: CallableFunction;
};

const AuctionSelection = ({selected, setSelected}: Props) => {
  const {Colors, Images, Fonts, Gutters, Layout} = useTheme();
  return (
    <View>
      <TextSemiBold
        text={t('common:how_would_you_like_to_sell_your_vehicle')}
        textStyle={[Fonts.poppinSemiBold24, {color: Colors.black_232C28}]}
      />
      <View style={[Gutters.smallTMargin]}>
        {AuctionSale?.map((item, index) => {
          const {title, desc} = item;
          return (
            <View
              key={index}
              style={[
                Gutters.xTinyPadding,
                Gutters.smallBMargin,
                {
                  borderWidth: 1,
                  borderRadius: 10,
                  borderColor:
                    selected === index ? Colors.primary : Colors.black_232C28,
                  backgroundColor:
                    selected === index
                      ? Colors.lightGreen_DBF5EC
                      : 'transparent',
                },
              ]}>
              <CustomRadioButton
                selected={selected}
                index={index}
                setSelected={setSelected}
                customStyle={[Layout.selfEnd, {marginBottom: 0}]}
                customRadioStyle={[
                  {
                    width: 24,
                    height: 24,
                    borderWidth: 2,
                    borderColor:
                      selected === index
                        ? Colors.primary
                        : Colors.dark_gray_676C6A,
                  },
                ]}
                innerCircle={[{width: 12, height: 12}]}
              />
              <View style={[Gutters.smallHPadding]}>
                <TextSemiBold
                  text={title}
                  textStyle={[
                    Fonts.poppinSemiBold24,
                    {color: Colors.black_232C28},
                  ]}
                />
                {desc?.map((item, index) => {
                  const {title} = item;
                  return (
                    <View
                      key={index}
                      style={[
                        Layout.row,
                        Gutters.littleVMargin,
                        Layout.alignItemsCenter,
                      ]}>
                      <View
                        style={[
                          {
                            width: 8,
                            height: 8,
                            borderRadius: 4,
                            backgroundColor: Colors.black_232C28,
                          },
                        ]}
                      />
                      <TextRegular
                        text={title}
                        textStyle={[
                          Fonts.poppinReg14,
                          Gutters.tinyLMargin,
                          {color: Colors.black_232C28},
                        ]}
                      />
                    </View>
                  );
                })}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default memo(AuctionSelection);
