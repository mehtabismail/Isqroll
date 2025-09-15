import React, {useEffect, useRef, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import ImagePicker from 'react-native-image-crop-picker';
import {CustomFastImage, TextSemiBold} from '../../../components';
import {useTheme} from '../../../hooks';
import {FlatList} from 'react-native-gesture-handler';
import {getURLPhoto} from '../../../utils/helpers';

type Props = {
  setSelectedImage: CallableFunction;
  selected: Array<object>;
  style?: any;
};

const TakePictures = ({setSelectedImage, style, selected}: Props) => {
  const {Colors, Images, Fonts, Gutters, Layout} = useTheme();
  const [loading, setLoading] = useState(false);
  const isUploadingImages = useRef(false);
  const [selectedImages, setSelectedImagesIn] =
    useState<Array<object>>(selected);
  useEffect(() => {
    setSelectedImagesIn(selected);
  }, [selected]);

  const picturesAlertDialog = () => {
    Alert.alert(
      'Alert',
      'You can not select more than 20 images',
      [
        {
          text: 'OK',
          onPress: () => console.log('cancel'),
        },
      ],
      {
        cancelable: false,
      },
    );
  };
  const getPictures = async () => {
    if (isUploadingImages.current === false) {
      isUploadingImages.current = true;
      if (selectedImages?.length == 20) {
        picturesAlertDialog();
        isUploadingImages.current = false;
        return;
      }
      setLoading(true);
      const result = await ImagePicker.openPicker({
        multiple: true,
        compressImageQuality: 0.5,
        width: 1000,
        height: 1000,
        mediaType: 'photo',
        maxFiles: 20,
      })
        .then(async images => {
          // const result = [...selectedImages];

          isUploadingImages.current = false;
          const result = [];

          for await (const image of images) {
            result.push({
              // uri: Platform.OS == 'ios' ? image?.sourceURL : image?.path,
              // name:
              //   Platform.OS === 'ios'
              //     ? image?.filename
              //     : image?.path.split('/')[11],
              // type: image?.mime,
              name: image?.path?.split('/').pop(),
              type: image?.mime,
              uri: image?.path,
            });
          }
          // setSelectedImagesIn(result);
          let dataArrayTemp =
            selectedImages?.length > 0
              ? [...selectedImages, ...result]
              : result;
          if (dataArrayTemp?.length > 20) {
            picturesAlertDialog();
            return;
          }
          setSelectedImage(dataArrayTemp);
          return dataArrayTemp;
        })
        .catch(err => {
          isUploadingImages.current = false;
          setLoading(false);
        });
      setTimeout(() => {
        setLoading(false);

        isUploadingImages.current = false;
      }, 2000);
    }
  };

  const removeImage = name => {
    const filteredImages = selectedImages.filter(image => image.name !== name);
    // setSelectedImagesIn(filteredImages);
    setSelectedImage(filteredImages);
  };

  return (
    <TouchableOpacity
      onPress={getPictures}
      // onPress={selectedImages?.length < 1 ? getPictures : () => {}}
      activeOpacity={selectedImages?.length < 1 ? 0.8 : 1}
      style={[
        Layout.fullWidth,
        {
          borderWidth: 1,
          // position: 'absolute',
          // zIndex: 999,
          borderColor: Colors.gray_C9C9C9,
          borderRadius: 6,
          backgroundColor: Colors.light_grayF4F4F4,
          height: 250,
        },
        style,
      ]}>
      {selectedImages?.length > 0 || selected?.length > 0 ? (
        <FlatList
          keyboardShouldPersistTaps="always"
          data={
            selectedImages?.length > 0
              ? selectedImages
              : selected?.length > 0
              ? selected
              : []
          }
          style={[Gutters.tinyBMargin, Gutters.tinyRMargin]}
          numColumns={2}
          showsVerticalScrollIndicator={true}
          keyExtractor={(_, index) => index?.toString()}
          renderItem={({item, index}) => {
            return (
              <View key={index} style={[Gutters.littleMargin]}>
                {loading ? (
                  <View
                    style={[
                      Layout.center,
                      {
                        width: 110,
                        height: 100,
                        borderRadius: 6,
                        borderWidth: 1,
                        borderColor: Colors.gray_C9C9C9,
                      },
                    ]}>
                    <ActivityIndicator color={Colors.primary} size={'small'} />
                  </View>
                ) : (
                  <View
                    style={[
                      Gutters.tinyTMargin,
                      Gutters.tinyLMargin,
                      {width: 120},
                    ]}>
                    <View
                      style={{
                        justifyContent: 'flex-end',
                        alignItems: 'flex-end',
                      }}>
                      <TouchableOpacity
                        style={{
                          height: 30,
                          width: 30,
                        }}
                        onPress={() => {
                          removeImage(item.name);
                        }}>
                        <Images.svg.RedClose.default />
                      </TouchableOpacity>
                    </View>
                    <TouchableOpacity
                      activeOpacity={1}
                      // onPress={getPictures}
                    >
                      <Image
                        source={{uri: item?.uri || getURLPhoto(item?.name)}}
                        style={{width: 110, height: 100, borderRadius: 6}}
                        resizeMode="cover"
                      />
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          }}
        />
      ) : (
        <View style={[Layout.fill, Layout.center]}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={getPictures}
            style={[Layout.center]}>
            <Images.svg.imagesIcon.default />
            <TextSemiBold
              text={t('common:add_photos')}
              textStyle={[
                Fonts.poppinSemiBold24,
                Gutters.smallVMargin,
                {color: Colors.black},
              ]}
            />
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );
};

export default TakePictures;
